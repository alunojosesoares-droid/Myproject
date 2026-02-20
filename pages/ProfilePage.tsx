

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTranslations } from '../hooks/useTranslations';
import { UserIcon, BuildingIcon, GraduationCapIcon, StarIcon, PencilIcon, ArrowLeftIcon, CheckBadgeIcon } from '../components/icons/Icons';
import type { Advisor, Review, User } from '../types';
import EditProfileModal from '../components/EditProfileModal';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';
import { mockAdvisors } from '../data/mockData';

interface ReviewedAdvisor {
  advisor: Advisor;
  review: Review;
}

const ProfilePage: React.FC = () => {
    const { user, updateUser } = useAuth();
    const t = useTranslations();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [reviewedAdvisors, setReviewedAdvisors] = useState<ReviewedAdvisor[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviewedAdvisors = async () => {
            if (!user) {
                setLoading(false);
                return;
            }
            setLoading(true);
            
            if (IS_PREVIEW_MODE) {
                const found: ReviewedAdvisor[] = [];
                mockAdvisors.forEach(advisor => {
                    advisor.reviews.forEach(review => {
                        // In preview mode, author name is the link
                        if (review.author === `${user.firstName} ${user.lastName}`) {
                            found.push({ advisor, review });
                        }
                    });
                });
                setReviewedAdvisors(found);
            } else if (supabase) {
                 const { data, error } = await supabase
                    .from('reviews')
                    .select(`*, advisors (*), profiles (first_name, last_name, primary_role, institution, is_anonymous)`) // Select first_name and last_name
                    .eq('author_id', user.id);

                if (error) {
                    console.error("Error fetching reviewed advisors:", error);
                } else if (data) {
                    const found = data.map((r: any) => ({
                        advisor: r.advisors,
                        review: {
                          id: r.id, 
                          author: r.profiles.is_anonymous ? t.common.anonymous : `${r.profiles.first_name} ${r.profiles.last_name}`, 
                          date: new Date(r.created_at).toISOString().split('T')[0],
                          comment: r.comment, ratings: r.ratings, overallRating: r.overall_rating,
                          authorRole: r.profiles.primary_role, authorInstitution: r.profiles.institution, isAnonymous: r.is_anonymous, authorVerified: user.isVerified,
                        }
                    }));
                    setReviewedAdvisors(found);
                }
            }
            setLoading(false);
        };
        fetchReviewedAdvisors();
    }, [user]);

    if (!user) {
        navigate('/login');
        return null;
    }

    const handleSaveProfile = (updatedUser: Partial<User>) => {
        updateUser(updatedUser);
        setIsModalOpen(false);
    };

    const displayUserName = user.isAnonymous ? t.profile.anonymousProfile : `${user.firstName} ${user.lastName}`;

    return (
        <>
            <div className="container mx-auto p-4 md:p-8">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold text-white">{t.profile.title}</h1>
                     <Link to="/" className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors">
                        <ArrowLeftIcon className="w-5 h-5" />
                        <span>{t.profile.backToHome}</span>
                    </Link>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* User Info Card */}
                    <div className="lg:col-span-1">
                        <div className="bg-slate-800 rounded-2xl shadow-lg p-6 border border-slate-700">
                            <div className="flex flex-col items-center text-center">
                                <div className="relative w-24 h-24 mb-4">
                                    {user.photoUrl ? (
                                        <img src={user.photoUrl} alt={displayUserName} className="w-24 h-24 rounded-full border-2 border-blue-400 object-cover" />
                                    ) : (
                                        <div className="w-24 h-24 bg-slate-700 flex items-center justify-center rounded-full border-2 border-blue-400">
                                            <UserIcon className="w-16 h-16 text-slate-500" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <h2 className="text-2xl font-bold text-white">{displayUserName}</h2>
                                    {user.isVerified && (
                                        <div title={t.profile.accountVerified}>
                                            <CheckBadgeIcon className="w-6 h-6 text-blue-400" />
                                        </div>
                                    )}
                                </div>
                                <p className="text-slate-300">{user.email}</p>
                            </div>
                            <div className="mt-6 border-t border-slate-700 pt-6 space-y-4 text-sm">
                                <InfoItem icon={<BuildingIcon className="w-5 h-5 text-slate-400"/>} label={t.profile.institution} value={t.translateData(user.institution)} />
                                {user.primaryRole && <InfoItem icon={<GraduationCapIcon className="w-5 h-5 text-slate-400"/>} label={t.profile.academicLevel} value={t.translateData(user.primaryRole)} />}
                            </div>

                            <div className="mt-6 border-t border-slate-700 pt-6">
                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                                >
                                    <PencilIcon className="w-4 h-4" />
                                    {t.profile.editProfile}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Reviewed Advisors List */}
                    <div className="lg:col-span-2">
                        <h2 className="text-2xl font-bold text-white mb-4">{t.profile.reviewedAdvisors}</h2>
                        {loading ? <p className="text-slate-400">Carregando avaliações...</p> : reviewedAdvisors.length > 0 ? (
                            <div className="space-y-4">
                                {reviewedAdvisors.map(({ advisor, review }) => (
                                    <ReviewedAdvisorCard key={advisor.orcid + review.id} advisor={advisor} review={review} />
                                ))}
                            </div>
                        ) : (
                             <div className="text-center py-12 px-6 bg-slate-800 rounded-2xl border border-slate-700">
                                <UserIcon className="w-10 h-10 mx-auto text-slate-500 mb-4" />
                                <p className="text-slate-400">{t.profile.noReviews}</p>
                             </div>
                        )}
                    </div>
                </div>
            </div>

            {isModalOpen && (
                <EditProfileModal
                    user={user}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveProfile}
                />
            )}
        </>
    );
};

// Helper component for user info items
const InfoItem: React.FC<{ icon: React.ReactNode; label: string; value: string | React.ReactNode }> = ({ icon, label, value }) => (
    <div className="flex items-start">
        <div className="flex-shrink-0 w-6 text-center">{icon}</div>
        <div className="ml-3">
            <p className="font-semibold text-slate-200">{label}</p>
            <div className="text-slate-300 whitespace-pre-wrap">{value}</div>
        </div>
    </div>
);

// Helper component for reviewed advisor cards
const ReviewedAdvisorCard: React.FC<{ advisor: Advisor; review: Review }> = ({ advisor, review }) => {
    const t = useTranslations();
    return (
        <Link to={`/advisor/${advisor.orcid}`} className="block bg-slate-800 hover:bg-slate-700 p-5 rounded-xl shadow-md border border-slate-700 transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-xl font-bold text-white">{advisor.name}</h3>
                    <p className="text-sm text-slate-400">{t.translateData(advisor.institution)}</p>
                </div>
                <div className="flex flex-col items-end text-right">
                     <div className="flex items-center gap-1">
                        <StarIcon className="w-5 h-5 text-yellow-400" />
                        <span className="text-white font-bold text-lg">{review.overallRating.toFixed(1)}</span>
                    </div>
                    <p className="text-xs text-slate-500">{t.profile.myRating}</p>
                </div>
            </div>
        </Link>
    );
};

export default ProfilePage;