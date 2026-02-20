

import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAdvisorData } from '../hooks/useAdvisorData';
import type { Review } from '../types';
import StarRating from '../components/StarRating';
import ReviewCard from '../components/ReviewCard';
import { UserIcon, StarIcon, HeartIcon, CheckCircleIcon, ScaleIcon, BrainIcon, LightBulbIcon, ExternalLinkIcon, LoginIcon, EyeIcon, XLogoIcon, InstagramIcon, WhatsAppIcon, BeakerIcon, ArrowLeftIcon, UserGroupIcon } from '../components/icons/Icons';
import { useAuth } from '../contexts/AuthContext';
import { useTranslations } from '../hooks/useTranslations';
import EditReviewModal from '../components/EditReviewModal';
import { moderateContent } from '../lib/moderation';
// import { Helmet } from 'react-helmet-async';

const AdvisorPage: React.FC = () => {
  const { orcid } = useParams<{ orcid: string }>();
  const { advisor, addReview, updateReview, reportReview, loading, error } = useAdvisorData(orcid || '');
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const t = useTranslations();
  const MAX_COMMENT_LENGTH = 1000;
  
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newReview, setNewReview] = useState({
    comment: '',
    ratings: {
      humanRelations: 0,
      conflictManagement: 0,
      commitment: 0,
      ethics: 0,
      domainKnowledge: 0,
      guidanceCapacity: 0,
      labManagement: 0,
    },
    isAnonymous: false,
  });

  const sortedReviews = useMemo(() => {
    if (!advisor?.reviews) return [];
    return [...advisor.reviews].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [advisor]);

  const overallAverage = useMemo(() => {
    if (!advisor || advisor.reviews.length === 0) return 0;
    const total = advisor.reviews.reduce((acc, review) => acc + review.overallRating, 0);
    return total / advisor.reviews.length;
  }, [advisor]);

  const criteriaAverages = useMemo(() => {
    if (!advisor || advisor.reviews.length === 0) return null;

    const reviewCount = advisor.reviews.length;
    const totalRatings: { [key in keyof Review['ratings']]: number } = {
        humanRelations: 0, conflictManagement: 0, commitment: 0, ethics: 0,
        domainKnowledge: 0, guidanceCapacity: 0, labManagement: 0,
    };

    advisor.reviews.forEach(review => {
        (Object.keys(totalRatings) as Array<keyof typeof totalRatings>).forEach(key => {
            totalRatings[key] += review.ratings[key];
        });
    });

    const averages = (Object.keys(totalRatings) as Array<keyof typeof totalRatings>).reduce((acc, key) => {
        acc[key] = totalRatings[key] / reviewCount;
        return acc;
    }, {} as { [key in keyof Review['ratings']]: number });
    
    return averages;
  }, [advisor]);

  const handleRatingChange = (category: keyof typeof newReview.ratings, value: number) => {
    setNewReview(prev => ({
      ...prev,
      ratings: { ...prev.ratings, [category]: value },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        alert(t.advisorPage.loginPrompt);
        navigate('/login');
        return;
    }

    const { humanRelations, conflictManagement, commitment, ethics, domainKnowledge, guidanceCapacity, labManagement } = newReview.ratings;
    const ratingsArray = [humanRelations, conflictManagement, commitment, ethics, domainKnowledge, guidanceCapacity, labManagement];
    
    if (ratingsArray.some(r => r === 0)) {
        alert(t.advisorPage.rateAllCriteriaPrompt);
        return;
    }
    
    setIsSubmitting(true);
    try {
      const moderationResult = await moderateContent(newReview.comment, t);
      if (!moderationResult.isAppropriate) {
          alert(`${t.moderation.inappropriate_content_alert}\n${t.moderation.blocked_reason} ${moderationResult.reasonLabel}`);
          return;
      }

      if (moderationResult.moderationSkipped) {
        alert(t.moderation.moderation_failed_warning);
      }

      const overallRating = ratingsArray.reduce((acc, curr) => acc + curr, 0) / ratingsArray.length;
      
      const isReviewAnonymous = user.isAnonymous || newReview.isAnonymous;

      const reviewToSubmit: Omit<Review, 'id' | 'author' | 'date'> = {
        comment: newReview.comment,
        ratings: newReview.ratings,
        isAnonymous: isReviewAnonymous,
        overallRating,
        authorRole: user.primaryRole,
        authorInstitution: user.institution,
        authorVerified: user.isVerified,
      };
      
      addReview(reviewToSubmit, user);
      
      setNewReview({
        comment: '',
        ratings: { humanRelations: 0, conflictManagement: 0, commitment: 0, ethics: 0, domainKnowledge: 0, guidanceCapacity: 0, labManagement: 0 },
        isAnonymous: false,
      });
    } catch (error) {
      console.error("An unexpected error occurred during review submission:", error);
      alert("Ocorreu um erro inesperado ao enviar a avaliação.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveReview = (updatedData: Omit<Review, 'id' | 'author' | 'date'>) => {
    if (editingReview) {
      updateReview(editingReview.id, updatedData);
      setEditingReview(null);
    }
  };

  if (loading) return <div className="text-center p-10">Carregando...</div>;
  if (error) return <div className="text-center p-10 text-red-500">{error}</div>;
  if (!advisor) return <div className="text-center p-10">Orientador não encontrado.</div>;
  
  const shareTitle = `Avaliações de ${advisor.name} no MeOrienta`;
  const shareText = `Confira as avaliações de ${advisor.name} (${advisor.institution}) com uma nota média de ${overallAverage.toFixed(1)} estrelas.`;
  const shareImageUrl = `${window.location.origin}/vite.svg`;

  const getViewText = (count: number) => {
    if (count === 1) return `1 ${t.advisorPage.view}`;
    return `${count} ${t.advisorPage.views}`;
  };

  const renderReviewWidget = () => {
    if (!user) {
      return (
        <div className="bg-slate-800 p-8 rounded-2xl shadow-lg border border-slate-700 sticky top-24 text-center">
            <h2 className="text-2xl font-bold text-white mb-3">{t.advisorPage.loginToReviewTitle}</h2>
            <p className="text-slate-300 mb-6">{t.advisorPage.loginToReviewBody}</p>
            <button
                onClick={() => navigate('/login')}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg transition duration-300 shadow-lg"
            >
                {t.advisorPage.loginButton}
            </button>
        </div>
      );
    }

    return (
      <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700 sticky top-24">
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-white text-center mb-1 flex items-center justify-center gap-2"><StarIcon className="w-6 h-6 text-yellow-400"/>{t.advisorPage.reviewWidgetTitle}</h2>
                <p className="text-sm text-slate-400 text-center">{t.advisorPage.reviewWidgetSubtitle}</p>
            </div>
          <div className="space-y-3">
              <RatingInput icon={<HeartIcon className="w-6 h-6 text-red-400"/>} label={t.advisorPage.criteria.humanRelations.label} description={t.advisorPage.criteria.humanRelations.description} value={newReview.ratings.humanRelations} onChange={(v) => handleRatingChange('humanRelations', v)} />
              <RatingInput icon={<UserGroupIcon className="w-6 h-6 text-orange-400"/>} label={t.advisorPage.criteria.conflictManagement.label} description={t.advisorPage.criteria.conflictManagement.description} value={newReview.ratings.conflictManagement} onChange={(v) => handleRatingChange('conflictManagement', v)} />
              <RatingInput icon={<CheckCircleIcon className="w-6 h-6 text-green-400"/>} label={t.advisorPage.criteria.commitment.label} description={t.advisorPage.criteria.commitment.description} value={newReview.ratings.commitment} onChange={(v) => handleRatingChange('commitment', v)} />
              <RatingInput icon={<ScaleIcon className="w-6 h-6 text-blue-400"/>} label={t.advisorPage.criteria.ethics.label} description={t.advisorPage.criteria.ethics.description} value={newReview.ratings.ethics} onChange={(v) => handleRatingChange('ethics', v)} />
              <RatingInput icon={<BrainIcon className="w-6 h-6 text-purple-400"/>} label={t.advisorPage.criteria.domainKnowledge.label} description={t.advisorPage.criteria.domainKnowledge.description} value={newReview.ratings.domainKnowledge} onChange={(v) => handleRatingChange('domainKnowledge', v)} />
              <RatingInput icon={<LightBulbIcon className="w-6 h-6 text-yellow-400"/>} label={t.advisorPage.criteria.guidanceCapacity.label} description={t.advisorPage.criteria.guidanceCapacity.description} value={newReview.ratings.guidanceCapacity} onChange={(v) => handleRatingChange('guidanceCapacity', v)} />
              <RatingInput icon={<BeakerIcon className="w-6 h-6 text-teal-400"/>} label={t.advisorPage.criteria.labManagement.label} description={t.advisorPage.criteria.labManagement.description} value={newReview.ratings.labManagement} onChange={(v) => handleRatingChange('labManagement', v)} />
          </div>
          <div>
            <label htmlFor="comment" className="block text-sm font-medium text-slate-300 mb-2">{t.advisorPage.commentLabel}</label>
            <textarea id="comment" value={newReview.comment} onChange={e => setNewReview(prev => ({...prev, comment: e.target.value}))} rows={4} maxLength={MAX_COMMENT_LENGTH} placeholder={t.advisorPage.commentPlaceholder} className="w-full bg-slate-900 border-slate-600 rounded-md p-2 text-white focus:ring-yellow-500 focus:border-yellow-500"></textarea>
            <p className="text-xs text-slate-500 text-right">{newReview.comment.length}/{MAX_COMMENT_LENGTH} {t.advisorPage.characters}</p>
          </div>
          <div className="flex items-center gap-2">
            <input 
                id="anonymous" 
                type="checkbox" 
                checked={user.isAnonymous || newReview.isAnonymous} 
                onChange={e => setNewReview(prev => ({...prev, isAnonymous: e.target.checked}))} 
                disabled={user.isAnonymous}
                className="form-checkbox bg-slate-700 text-yellow-500 rounded focus:ring-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed" 
            />
            <label htmlFor="anonymous" className={`text-sm ${user.isAnonymous ? 'text-slate-500' : 'text-slate-300'}`}>
              {t.advisorPage.publishAnonymously} {user.isAnonymous && `(${t.advisorPage.enabledInProfile})`}
            </label>
          </div>
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg transition duration-300 shadow-lg disabled:bg-slate-500 disabled:cursor-not-allowed"
          >
            {isSubmitting ? t.moderation.checking_content : t.advisorPage.submitButton}
          </button>
        </form>
      </div>
    );
  };

  return (
    <>
      {/* <Helmet>
        <title>{shareTitle}</title>
        <meta name="description" content={shareText} />
        <meta property="og:title" content={shareTitle} />
        <meta property="og:description" content={shareText} />
        <meta property="og:image" content={shareImageUrl} />
        <meta property="og:url" content={window.location.href} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="MeOrienta" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={shareTitle} />
        <meta name="twitter:description" content={shareText} />
        <meta name="twitter:image" content={shareImageUrl} />
      </Helmet> */}
      <div className="container mx-auto p-4 md:p-8">
        <div className="bg-slate-800 rounded-2xl shadow-lg border border-slate-700 p-6 md:p-8 mb-8">
          <div className="flex flex-row items-start gap-4">
            <button
              onClick={() => navigate(-1)}
              className="text-slate-400 hover:text-white transition-colors"
              aria-label={t.advisorPage.backToPrevious}
            >
              <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8 w-full">
                <div className="flex-shrink-0">
                  <div className="w-24 h-24 bg-slate-700 flex items-center justify-center rounded-full">
                    <UserIcon className="w-16 h-16 text-slate-500" />
                  </div>
                </div>
                <div className="flex-grow w-full text-center md:text-left">
                  <div className="uppercase tracking-wide text-sm text-yellow-400 font-semibold">{t.translateData(advisor.institution)}</div>
                  <h1 className="block mt-1 text-3xl lg:text-4xl leading-tight font-bold text-white">{advisor.name}</h1>
                  <p className="mt-2 text-slate-300">{t.translateData(advisor.area)}</p>
                  
                  <div className="mt-3 text-sm text-slate-400 flex items-center justify-center md:justify-start gap-2">
                    <span>ORCID:</span>
                    <a
                        href={`https://orcid.org/${advisor.orcid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-blue-400 hover:text-blue-300 hover:underline transition-colors"
                        title={t.advisorPage.viewOrcidProfile}
                    >
                        {advisor.orcid}
                        <ExternalLinkIcon className="w-4 h-4" />
                    </a>
                  </div>

                  <div className="mt-4 flex items-center justify-center md:justify-start gap-x-6 gap-y-2 flex-wrap">
                    <div className="flex items-center">
                        <StarIcon className="w-5 h-5 text-yellow-400 mr-1.5" />
                        <span className="font-bold text-white">{overallAverage.toFixed(1)}</span>
                        <span className="text-slate-400 ml-1.5 text-sm">({advisor.reviews.length} {advisor.reviews.length === 1 ? t.searchResults.review : t.searchResults.reviews})</span>
                    </div>
                    <div className="flex items-center text-slate-400">
                        <EyeIcon className="w-5 h-5 mr-1.5"/>
                        <span className="text-sm">{getViewText(advisor.views || 0)}</span>
                    </div>
                  </div>
                </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
              {criteriaAverages && advisor.reviews.length > 0 && (
                <RatingsSummary averages={criteriaAverages} t={t} />
              )}
              <h2 className="text-2xl font-bold mb-4 text-white">{t.advisorPage.reviewsTitle} ({sortedReviews.length})</h2>
              <div className="space-y-6">
                  {sortedReviews.length > 0 ? (
                      sortedReviews.map(review => (
                          <ReviewCard
                              key={review.id}
                              review={review}
                              onEdit={(r) => setEditingReview(r)}
                              onReport={(id) => reportReview(id)}
                              currentUser={user}
                          />
                      ))
                  ) : (
                      <p className="text-slate-300">{t.advisorPage.noReviewsYet}</p>
                  )}
              </div>
          </div>

          <div className="lg:col-span-1">
            {renderReviewWidget()}
          </div>
        </div>
      </div>
      
      {editingReview && (
        <EditReviewModal 
          review={editingReview}
          onClose={() => setEditingReview(null)}
          onSave={handleSaveReview}
        />
      )}
    </>
  );
};

const RatingsSummary: React.FC<{ averages: Record<keyof Review['ratings'], number>, t: any }> = ({ averages, t }) => {
    const criteria = [
        { key: 'humanRelations', icon: <HeartIcon className="w-5 h-5 text-red-400"/>, label: t.advisorPage.criteria.humanRelations.label },
        { key: 'conflictManagement', icon: <UserGroupIcon className="w-5 h-5 text-orange-400"/>, label: t.advisorPage.criteria.conflictManagement.label },
        { key: 'commitment', icon: <CheckCircleIcon className="w-5 h-5 text-green-400"/>, label: t.advisorPage.criteria.commitment.label },
        { key: 'ethics', icon: <ScaleIcon className="w-5 h-5 text-blue-400"/>, label: t.advisorPage.criteria.ethics.label },
        { key: 'domainKnowledge', icon: <BrainIcon className="w-5 h-5 text-purple-400"/>, label: t.advisorPage.criteria.domainKnowledge.label },
        { key: 'guidanceCapacity', icon: <LightBulbIcon className="w-5 h-5 text-yellow-400"/>, label: t.advisorPage.criteria.guidanceCapacity.label },
        { key: 'labManagement', icon: <BeakerIcon className="w-5 h-5 text-teal-400"/>, label: t.advisorPage.criteria.labManagement.label },
    ];

    return (
        <div className="bg-slate-800 rounded-2xl shadow-lg border border-slate-700 p-6 md:p-8 mb-8">
            <h2 className="text-2xl font-bold mb-4 text-white">Resumo das Avaliações</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {criteria.map(({ key, icon, label }) => (
                    <div key={key} className="flex justify-between items-center">
                        <div className="flex items-center gap-3 text-slate-300">
                            {icon}
                            <span className="text-sm">{label}</span>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <StarRating rating={averages[key as keyof typeof averages]} size="w-4 h-4" />
                            <span className="font-bold text-white w-8 text-right text-sm">
                                {averages[key as keyof typeof averages].toFixed(1)}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


const RatingInput = ({ icon, label, description, value, onChange }: { icon: React.ReactNode, label: string, description: string, value: number, onChange: (value: number) => void }) => (
    <div className="bg-slate-700/50 p-3 rounded-lg flex justify-between items-center border border-slate-600">
        <div className="flex items-center gap-3">
            {icon}
            <div>
                <h4 className="font-semibold text-white">{label}</h4>
                <p className="text-xs text-slate-400">{description}</p>
            </div>
        </div>
        <div className="flex-shrink-0">
            <StarRating rating={value} onRatingChange={onChange} editable={true} />
        </div>
    </div>
);


export default AdvisorPage;