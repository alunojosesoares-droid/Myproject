import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslations } from '../hooks/useTranslations';
import type { Advisor } from '../types';
import { StarIcon, TrophyIcon, BuildingIcon, BookOpenIcon, UserIcon } from './icons/Icons';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';
import { mockAdvisors } from '../data/mockData';

interface RankedAdvisor extends Advisor {
    averageRating: number;
    review_count: number;
}

const normalizeInstitutionName = (name: string): string => {
    if (!name) return '';
    const lowerName = name.toLowerCase().trim();
    const institutionMap: { [key: string]: string } = {
        'universidade de são paulo': 'Universidade de São Paulo (USP)',
        'university of são paulo': 'Universidade de São Paulo (USP)',
        'usp': 'Universidade de São Paulo (USP)',
        'universidade federal do rio de janeiro': 'Universidade Federal do Rio de Janeiro (UFRJ)',
        'federal university of rio de janeiro': 'Universidade Federal do Rio de Janeiro (UFRJ)',
        'ufrj': 'Universidade Federal do Rio de Janeiro (UFRJ)',
        'universidade federal de são carlos': 'Universidade Federal de São Carlos (UFSCar)',
        'federal university of são carlos': 'Universidade Federal de São Carlos (UFSCar)',
        'ufscar': 'Universidade Federal de São Carlos (UFSCar)',
    };
    if (institutionMap[lowerName]) return institutionMap[lowerName];
    for (const key in institutionMap) {
        if (lowerName.includes(key)) return institutionMap[key];
    }
    return name.trim();
};

const TopRanked: React.FC = () => {
    const t = useTranslations();
    const [topInstitutions, setTopInstitutions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const processRanking = (advisorsWithReviews: any[]) => {
        const groupedByInstitution: { [key: string]: any[] } = {};
        for (const advisor of advisorsWithReviews) {
            const institutionKey = normalizeInstitutionName(advisor.institution);
            if (!groupedByInstitution[institutionKey]) {
                groupedByInstitution[institutionKey] = [];
            }
            groupedByInstitution[institutionKey].push(advisor);
        }

        const filteredInstitutions = Object.entries(groupedByInstitution).filter(([_, advisors]) => advisors.length > 0);

        const institutionsWithLatestReviewDate = filteredInstitutions.map(([institution, advisors]) => {
            const latestDate = new Date(Math.max(...advisors.map(a => new Date(a.latest_review_date || 0).getTime())));
            return { institution, advisors, latestDate };
        });

        institutionsWithLatestReviewDate.sort((a, b) => b.latestDate.getTime() - a.latestDate.getTime());
        const top3Institutions = institutionsWithLatestReviewDate.slice(0, 3);
        
        const topAdvisorsByInstitution = top3Institutions.map(({ institution, advisors }) => {
            advisors.sort((a, b) => {
                const ratingDiff = (b.average_rating || 0) - (a.average_rating || 0);
                if (ratingDiff !== 0) {
                    return ratingDiff;
                }
                return (b.review_count || 0) - (a.review_count || 0);
            });
            return { institution, advisors: advisors.slice(0, 3) };
        });

        setTopInstitutions(topAdvisorsByInstitution);
        setLoading(false);
    };

    useEffect(() => {
        const fetchAndRank = async () => {
            if (IS_PREVIEW_MODE) {
                try {
                    const advisorsWithReviews = mockAdvisors
                        .filter(a => a && Array.isArray(a.reviews) && a.reviews.length > 0)
                        .map(advisor => {
                            const validReviews = advisor.reviews.filter(r => r && typeof r.overallRating === 'number' && r.date);
                            if (validReviews.length === 0) return null;

                            const totalRating = validReviews.reduce((acc, r) => acc + r.overallRating, 0);
                            const reviewCount = validReviews.length;
                            const averageRating = totalRating / reviewCount;
                            
                            const latestReviewDate = new Date(Math.max(...validReviews.map(r => new Date(r.date).getTime()))).toISOString();

                            return {
                                ...advisor,
                                average_rating: averageRating,
                                review_count: reviewCount,
                                latest_review_date: latestReviewDate,
                            };
                        })
                        .filter(Boolean); // Remove nulls from the array

                    processRanking(advisorsWithReviews as any[]);
                } catch (e) {
                    console.error("Error processing preview ranking:", e);
                    setLoading(false);
                    setTopInstitutions([]);
                }
                return;
            }

            if (!supabase) {
                console.error("Supabase client not initialized.");
                setLoading(false);
                return;
            }

            const { data: advisorsWithReviews, error } = await supabase
                .rpc('get_advisors_with_reviews_for_ranking');

            if (error || !advisorsWithReviews) {
                console.error("Error fetching top ranked advisors:", error);
                setLoading(false);
                return;
            }
            processRanking(advisorsWithReviews);
        };
        fetchAndRank();
    }, [t]);

    if (loading || topInstitutions.length === 0) {
        return null;
    }

    return (
        <section className="py-20 sm:py-28">
            <div className="container mx-auto px-6">
                <div className="text-center mb-12">
                     <div className="inline-block bg-yellow-400/10 p-3 rounded-full mb-4">
                        <TrophyIcon className="h-8 w-8 text-yellow-400" />
                    </div>
                    <h2 className="text-4xl md:text-5xl font-bold text-white font-serif">
                        {t.home.topRanked.title}
                    </h2>
                    <p className="text-lg text-slate-300 mt-2">{t.home.topRanked.subtitle}</p>
                    <span className="inline-block bg-yellow-500 text-slate-900 font-bold text-sm px-4 py-1 rounded-full tracking-wider uppercase mt-3">
                        {t.home.topRanked.topRatedSubtitle}
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {topInstitutions.map(({ institution, advisors }) => (
                        <div key={institution} className="flex flex-col">
                           <div className="flex items-center gap-3 mb-4 pl-2 min-h-16">
                                <BuildingIcon className="w-6 h-6 text-slate-400" />
                                <h3 className="text-lg font-semibold text-white">{t.translateData(institution)}</h3>
                           </div>
                           <div className="grid grid-cols-1 gap-4">
                                {advisors.map((advisor: any, index: number) => (
                                    <Link 
                                        to={`/advisor/${advisor.orcid}`} 
                                        key={advisor.orcid} 
                                        className="block bg-slate-800 hover:bg-slate-700 p-4 rounded-xl shadow-lg border border-slate-700 transition-all duration-300 transform hover:-translate-y-1 flex flex-col"
                                    >
                                        <div className="flex-grow">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-slate-700 text-yellow-400 rounded-full font-bold text-sm">
                                                    #{index + 1}
                                                </div>
                                                <div className="flex-shrink-0 bg-slate-900/50 p-2 rounded-lg">
                                                    <UserIcon className="w-6 h-6 text-slate-400" />
                                                </div>
                                                <div className="flex-grow min-w-0">
                                                    <h4 className="text-white font-bold truncate">{advisor.name}</h4>
                                                    <p className="text-xs text-slate-400 flex items-center gap-1 truncate">
                                                        <BookOpenIcon className="w-3 h-3 flex-shrink-0" />
                                                        {t.translateData(advisor.area)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-3 pt-3 border-t border-slate-700 flex justify-between items-center text-sm">
                                            <div className="flex items-center gap-1">
                                                <StarIcon className="w-5 h-5 text-yellow-400" />
                                                <span className="text-white font-bold">{(advisor.average_rating || 0).toFixed(1)}</span>
                                            </div>
                                            <span className="text-slate-400">
                                                {advisor.review_count} {advisor.review_count === 1 ? t.searchResults.review : t.searchResults.reviews}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                           </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TopRanked;