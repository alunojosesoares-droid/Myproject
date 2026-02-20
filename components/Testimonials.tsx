
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslations } from '../hooks/useTranslations';
import { ArrowLeftIcon, ArrowRightIcon } from './icons/Icons';
import { useAuth } from '../contexts/AuthContext';
import RatingModal from './RatingModal';
import type { Testimonial } from '../types';
import TestimonialCard from './TestimonialCard';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';

// Changed to named export
export const Testimonials: React.FC = () => {
    const t = useTranslations();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const scrollContainer = useRef<HTMLDivElement>(null);

    const fetchTestimonials = async () => {
        setLoading(true);
        if (IS_PREVIEW_MODE) {
            // Em modo de preview, continuamos usando os dados estáticos.
            const staticData = t.home.testimonials.cards.map((card: any) => ({
                ...card,
                author_name: card.author,
                author_role: card.role,
                created_at: new Date().toISOString(),
            }));
            setTestimonials(staticData);
            setLoading(false);
            return;
        }

        if (supabase) {
            const { data, error } = await supabase
                .from('testimonials')
                .select(`*, profiles (first_name, last_name, primary_role, institution, is_anonymous)`)
                .eq('status', 'visible')
                .order('created_at', { ascending: false })
                .limit(10);
            
            if (error) {
                console.error("Error fetching testimonials:", error);
                setTestimonials([]);
            } else {
                const mappedData = data.map((item: any) => ({
                    ...item,
                    author_name: item.profiles.is_anonymous ? t.common.anonymous : `${item.profiles.first_name} ${item.profiles.last_name}`,
                    author_role: `${item.profiles.primary_role} - ${item.profiles.institution}`,
                    is_anonymous: item.profiles.is_anonymous,
                }));
                setTestimonials(mappedData);
            }
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchTestimonials();
    }, [t]);

    const avatarColors = [
        'bg-blue-500', 'bg-indigo-500', 'bg-purple-500',
        'bg-pink-500', 'bg-red-500', 'bg-orange-500',
        'bg-teal-500', 'bg-green-500', 'bg-cyan-500', 'bg-sky-500'
    ];

    const handleRateSiteClick = () => {
        if (user) {
            setIsRatingModalOpen(true);
        } else {
            navigate('/login');
        }
    };

    const handleRatingSubmit = async (rating: number, comment: string) => {
        if (!user || !comment.trim() || IS_PREVIEW_MODE || !supabase) {
            return;
        }

        const { error } = await supabase
            .from('testimonials')
            .insert({
                author_id: user.id,
                quote: comment,
                rating: rating,
                status: 'visible'
            });

        if (error) {
            console.error("Error submitting testimonial:", error);
            alert(error.message);
        } else {
            // Refresh the list to show the new testimonial
            fetchTestimonials();
        }
    };
    
    const handleReportTestimonial = async (testimonialId: string) => {
        if (IS_PREVIEW_MODE) {
            // Fix: Use testimonialId and complete the map function
            setTestimonials(prev => prev.map(t => t.id === testimonialId ? { ...t, status: 'reported' as 'reported' } : t));
            return;
        }
        if (supabase) {
            const { error } = await supabase.rpc('report_testimonial', {
                testimonial_id_to_report: testimonialId,
            });
            
            if (error) {
                console.error("Error reporting testimonial:", error);
            } else {
                setTestimonials(prev => prev.filter(t => t.id !== testimonialId));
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

    const hasScroll = testimonials.length > 3; // Or a more dynamic check based on container width

    return (
        <>
            <section className="py-16 sm:py-20">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl md:text-5xl font-bold text-white font-serif">
                            {t.home.testimonials.title}
                        </h2>
                        <p className="text-lg text-slate-300 mt-2">{t.home.testimonials.subtitle}</p>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-10">
                            <svg className="animate-spin -ml-1 mr-3 h-8 w-8 text-yellow-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <p className="text-slate-400">Carregando depoimentos...</p>
                        </div>
                    ) : testimonials.length > 0 ? (
                        <div className="relative">
                            {hasScroll && (
                                <button
                                    onClick={() => handleScroll('left')}
                                    className="absolute top-1/2 -left-4 md:-left-6 z-10 transform -translate-y-1/2 bg-slate-800/50 hover:bg-slate-700/80 rounded-full p-2 transition-all"
                                    aria-label="Previous testimonial"
                                >
                                    <ArrowLeftIcon className="w-6 h-6 text-white" />
                                </button>
                            )}

                            <div
                                ref={scrollContainer}
                                className="flex items-stretch overflow-x-auto snap-x snap-mandatory scroll-smooth hide-scrollbar -mx-4"
                            >
                                {testimonials.map((testimonial, index) => (
                                    <TestimonialCard
                                        key={testimonial.id}
                                        testimonial={testimonial}
                                        currentUser={user}
                                        onReport={handleReportTestimonial}
                                        avatarColor={avatarColors[index % avatarColors.length]}
                                    />
                                ))}
                            </div>

                            {hasScroll && (
                                <button
                                    onClick={() => handleScroll('right')}
                                    className="absolute top-1/2 -right-4 md:-right-6 z-10 transform -translate-y-1/2 bg-slate-800/50 hover:bg-slate-700/80 rounded-full p-2 transition-all"
                                    aria-label="Next testimonial"
                                >
                                    <ArrowRightIcon className="w-6 h-6 text-white" />
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-10 px-6 bg-slate-800 rounded-2xl border border-slate-700">
                            <p className="text-slate-400">Nenhum depoimento ainda. Seja o primeiro a dar feedback!</p>
                        </div>
                    )}
                    
                    <div className="mt-12 text-center">
                        <button onClick={handleRateSiteClick} className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-8 rounded-lg transition-colors text-base shadow-lg transform hover:scale-105">
                            {t.home.testimonials.rateButton}
                        </button>
                    </div>
                </div>
            </section>

            {isRatingModalOpen && (
                <RatingModal onClose={() => setIsRatingModalOpen(false)} onSubmit={handleRatingSubmit} />
            )}
            <style>{`
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </>
    );
};