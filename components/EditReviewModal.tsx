import React, { useState } from 'react';
import type { Review } from '../types';
import { useTranslations } from '../hooks/useTranslations';
import StarRating from './StarRating';
import { HeartIcon, CheckCircleIcon, ScaleIcon, BrainIcon, LightBulbIcon, BeakerIcon, UserGroupIcon } from './icons/Icons';
import { moderateContent } from '../lib/moderation';

interface EditReviewModalProps {
  review: Review;
  onClose: () => void;
  onSave: (updatedData: Omit<Review, 'id' | 'author' | 'date'>) => void;
}

const MAX_COMMENT_LENGTH = 1000;

const EditReviewModal: React.FC<EditReviewModalProps> = ({ review, onClose, onSave }) => {
    const t = useTranslations();
    const [comment, setComment] = useState(review.comment || '');
    const [ratings, setRatings] = useState(review.ratings);
    const [isSaving, setIsSaving] = useState(false);

    const handleRatingChange = (category: keyof typeof ratings, value: number) => {
        setRatings(prev => ({ ...prev, [category]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        const ratingsArray = Object.values(ratings);
        if (ratingsArray.some(r => r === 0)) {
            alert(t.advisorPage.rateAllCriteriaPrompt);
            return;
        }

        setIsSaving(true);
        try {
            const moderationResult = await moderateContent(comment, t);
            if (!moderationResult.isAppropriate) {
                alert(`${t.moderation.inappropriate_content_alert}\n${t.moderation.blocked_reason} ${moderationResult.reasonLabel}`);
                return;
            }

            if (moderationResult.moderationSkipped) {
                alert(t.moderation.moderation_failed_warning);
            }

            const overallRating = (ratingsArray as number[]).reduce((acc, curr) => acc + curr, 0) / ratingsArray.length;

            onSave({
                comment: comment.trim(),
                ratings,
                overallRating,
                isAnonymous: review.isAnonymous,
                authorInstitution: review.authorInstitution,
                authorRole: review.authorRole,
                authorVerified: review.authorVerified,
            });
        } catch (error) {
            console.error("An unexpected error occurred while saving the review:", error);
            alert("Ocorreu um erro inesperado ao salvar a avaliação.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-700 animate-fade-in-up flex flex-col"
                style={{ maxHeight: '90vh' }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6 md:p-8 pb-4 flex-shrink-0">
                    <h2 className="text-2xl font-bold text-white text-center">{t.advisorPage.editReviewModalTitle}</h2>
                </div>

                <form onSubmit={handleSubmit} className="flex-grow flex flex-col overflow-hidden">
                    <div className="px-6 md:px-8 space-y-4 overflow-y-auto flex-grow">
                        <RatingInput icon={<HeartIcon className="w-6 h-6 text-red-400"/>} label={t.advisorPage.criteria.humanRelations.label} description={t.advisorPage.criteria.humanRelations.description} value={ratings.humanRelations} onChange={(v) => handleRatingChange('humanRelations', v)} />
                        <RatingInput icon={<UserGroupIcon className="w-6 h-6 text-orange-400"/>} label={t.advisorPage.criteria.conflictManagement.label} description={t.advisorPage.criteria.conflictManagement.description} value={ratings.conflictManagement} onChange={(v) => handleRatingChange('conflictManagement', v)} />
                        <RatingInput icon={<CheckCircleIcon className="w-6 h-6 text-green-400"/>} label={t.advisorPage.criteria.commitment.label} description={t.advisorPage.criteria.commitment.description} value={ratings.commitment} onChange={(v) => handleRatingChange('commitment', v)} />
                        <RatingInput icon={<ScaleIcon className="w-6 h-6 text-blue-400"/>} label={t.advisorPage.criteria.ethics.label} description={t.advisorPage.criteria.ethics.description} value={ratings.ethics} onChange={(v) => handleRatingChange('ethics', v)} />
                        <RatingInput icon={<BrainIcon className="w-6 h-6 text-purple-400"/>} label={t.advisorPage.criteria.domainKnowledge.label} description={t.advisorPage.criteria.domainKnowledge.description} value={ratings.domainKnowledge} onChange={(v) => handleRatingChange('domainKnowledge', v)} />
                        <RatingInput icon={<LightBulbIcon className="w-6 h-6 text-yellow-400"/>} label={t.advisorPage.criteria.guidanceCapacity.label} description={t.advisorPage.criteria.guidanceCapacity.description} value={ratings.guidanceCapacity} onChange={(v) => handleRatingChange('guidanceCapacity', v)} />
                        <RatingInput icon={<BeakerIcon className="w-6 h-6 text-teal-400"/>} label={t.advisorPage.criteria.labManagement.label} description={t.advisorPage.criteria.labManagement.description} value={ratings.labManagement} onChange={(v) => handleRatingChange('labManagement', v)} />
                        
                        <div>
                            <label htmlFor="comment-edit" className="block text-sm font-medium text-slate-300 mb-2">{t.advisorPage.commentLabel}</label>
                            <textarea id="comment-edit" value={comment} onChange={e => setComment(e.target.value)} rows={4} maxLength={MAX_COMMENT_LENGTH} placeholder={t.advisorPage.commentPlaceholder} className="w-full bg-slate-900 border-slate-600 rounded-md p-2 text-white focus:ring-yellow-500 focus:border-yellow-500"></textarea>
                            <p className="text-xs text-slate-500 text-right">{comment.length}/{MAX_COMMENT_LENGTH} {t.advisorPage.characters}</p>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 p-6 md:p-8 pt-4 border-t border-slate-700 flex-shrink-0">
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                        >
                            {t.profile.cancel}
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg transition-colors disabled:bg-slate-500 disabled:cursor-not-allowed"
                        >
                            {isSaving ? t.moderation.checking_content : t.advisorPage.saveReviewButton}
                        </button>
                    </div>
                </form>
            </div>
            <style>{`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
            `}</style>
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

export default EditReviewModal;