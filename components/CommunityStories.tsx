import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { CommunityStory } from '../types';
import StorySubmissionModal from './StorySubmissionModal';
import { ArrowLeftIcon, ArrowRightIcon } from './icons/Icons';
import { useTranslations } from '../hooks/useTranslations';
import StoryCard from './StoryCard';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';
import { mockCommunityStories } from '../data/stories';

const StoryCardSkeleton: React.FC = () => (
    <div className="snap-center flex-shrink-0 w-full md:w-1/2 lg:w-1/3 px-4">
        <div className="bg-slate-800 p-8 rounded-xl shadow-lg border border-slate-700 flex flex-col h-full min-h-[300px] animate-pulse">
            <div className="h-4 bg-slate-700 rounded w-1/3 mb-6"></div>
            <div className="space-y-3 flex-grow">
                <div className="h-2 bg-slate-700 rounded"></div>
                <div className="h-2 bg-slate-700 rounded"></div>
                <div className="h-2 bg-slate-700 rounded w-5/6"></div>
            </div>
            <div className="mt-auto pt-6 border-t border-slate-700">
                <div className="flex flex-col items-center">
                    <div className="w-12 h-12 bg-slate-700 rounded-full mb-3"></div>
                    <div>
                        <div className="h-2.5 bg-slate-700 rounded-full w-32 mb-2"></div>
                        <div className="w-48 h-2 bg-slate-700 rounded-full"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);


const CommunityStories: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const t = useTranslations();
    const [visibleStories, setVisibleStories] = useState<CommunityStory[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const scrollContainer = useRef<HTMLDivElement>(null);

    const fetchStories = async () => {
        setIsLoading(true);
        if (IS_PREVIEW_MODE) {
            // Get translated base stories from translations file
            const translatedStories = t.communityStories.cards || [];
            // Get stories submitted during the session, which might have been approved by admin
            const submittedVisibleStories = mockCommunityStories.filter(s => s.status === 'visible');
            // Combine them, showing newly submitted stories first
            setVisibleStories([...submittedVisibleStories, ...translatedStories]);
        } else if (supabase) {
            const { data, error } = await supabase
                .from('stories')
                .select(`id, story, created_at, profiles ( first_name, last_name, photo_url, primary_role, institution, is_verified, is_anonymous )`)
                .eq('status', 'visible')
                .order('created_at', { ascending: false });

            if (error) {
                console.error("Error fetching stories:", error);
            } else if (data) {
                const mappedStories: CommunityStory[] = data.map((s: any) => ({
                    id: s.id,
                    authorName: s.profiles.is_anonymous ? t.common.anonymous : `${s.profiles.first_name} ${s.profiles.last_name}`,
                    authorPhotoUrl: s.profiles.is_anonymous ? undefined : s.profiles.photo_url,
                    authorRole: `${s.profiles.primary_role} - ${s.profiles.institution}`,
                    story: s.story,
                    date: s.created_at,
                    authorVerified: s.profiles.is_verified,
                    status: 'visible'
                }));
                setVisibleStories(mappedStories);
            }
        }
        setIsLoading(false);
    };

    useEffect(() => {
        fetchStories();
    }, [t]);

    const handleOpenModal = () => {
        if (user) {
            setIsModalOpen(true);
        } else {
            navigate('/login');
        }
    };
    
    const handleReportStory = async (storyId: string) => {
        if (IS_PREVIEW_MODE) {
            const storyIndex = mockCommunityStories.findIndex(s => s.id === storyId);
            if (storyIndex > -1) {
                mockCommunityStories[storyIndex].status = 'reported';
            }
             // Also update UI for built-in stories
            setVisibleStories(prev => prev.map(s => s.id === storyId ? { ...s, status: 'reported' } : s));
            return;
        }
        if (supabase) {
            const { error } = await supabase.rpc('report_story', {
                story_id_to_report: storyId,
            });
            
            if (error) {
                console.error("Error reporting story:", error);
            } else {
                setVisibleStories(prev => prev.filter(s => s.id !== storyId));
            }
        }
    };

    const handleScroll = (direction: 'left' | 'right') => {
        if (scrollContainer.current) {
            const card = scrollContainer.current.children[0] as HTMLElement;
            if (!card) return;
            const cardWidth = card.offsetWidth;
            const scrollAmount = direction === 'left' ? -cardWidth : cardWidth;
            scrollContainer.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <>
            <section className="py-16 sm:py-20">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl md:text-5xl font-bold text-white font-serif">
                            {t.communityStories.title}
                        </h2>
                        <p className="text-lg text-slate-300 mt-2">{t.communityStories.subtitle}</p>
                    </div>
                     {isLoading ? (
                        <div className="relative">
                            <div className="flex overflow-hidden -mx-4">
                                <StoryCardSkeleton />
                                <StoryCardSkeleton />
                                <StoryCardSkeleton />
                            </div>
                        </div>
                    ) : (
                        <div className="relative">
                            <button onClick={() => handleScroll('left')} className="absolute top-1/2 -left-4 md:-left-6 z-10 transform -translate-y-1/2 bg-slate-800/50 hover:bg-slate-700/80 rounded-full p-2 transition-all" aria-label="Previous story">
                                <ArrowLeftIcon className="w-6 h-6 text-white" />
                            </button>
                            
                            <div ref={scrollContainer} className="flex items-stretch overflow-x-auto snap-x snap-mandatory scroll-smooth hide-scrollbar -mx-4">
                                {visibleStories.map((story) => (
                                    <StoryCard
                                        key={story.id}
                                        story={story}
                                        currentUser={user}
                                        onReport={() => handleReportStory(story.id)}
                                    />
                                ))}
                            </div>
                            
                            <button onClick={() => handleScroll('right')} className="absolute top-1/2 -right-4 md:-right-6 z-10 transform -translate-y-1/2 bg-slate-800/50 hover:bg-slate-700/80 rounded-full p-2 transition-all" aria-label="Next story">
                                <ArrowRightIcon className="w-6 h-6 text-white" />
                            </button>
                        </div>
                    )}

                    <div className="mt-12 text-center">
                        <button onClick={handleOpenModal} className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-8 rounded-lg transition-colors text-base shadow-lg transform hover:scale-105">
                            {t.communityStories.button}
                        </button>
                    </div>
                </div>
            </section>

            {isModalOpen && <StorySubmissionModal user={user} onClose={() => setIsModalOpen(false)} onStorySubmit={fetchStories} />}
             <style>{`
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </>
    );
};

export default CommunityStories;