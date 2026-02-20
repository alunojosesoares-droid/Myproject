import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslations } from '../hooks/useTranslations';
import { UserIcon, BuildingIcon, BookOpenIcon, SearchIcon, HeartIcon, CheckCircleIcon, ScaleIcon, BrainIcon, LightBulbIcon, BeakerIcon, StarIcon, UserGroupIcon } from '../components/icons/Icons';
import StarRating from '../components/StarRating';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';
import { mockAdvisors } from '../data/mockData';

const SearchResultsPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') || '';
    const t = useTranslations();
    const [foundAdvisors, setFoundAdvisors] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdvisors = async () => {
            if (!query) {
                setFoundAdvisors([]);
                setLoading(false);
                return;
            }
            setLoading(true);
            const lowerCaseQuery = query.toLowerCase();

            if (IS_PREVIEW_MODE) {
                const results = mockAdvisors
                    .filter(advisor =>
                        advisor.name.toLowerCase().includes(lowerCaseQuery) ||
                        advisor.institution.toLowerCase().includes(lowerCaseQuery) ||
                        advisor.area.toLowerCase().includes(lowerCaseQuery)
                    )
                    .map(a => {
                        const review_count = a.reviews.length;
                        if (review_count === 0) {
                            return { ...a, review_count: 0, avg_ratings: null };
                        }

                        const totalRatings = {
                            humanRelations: 0, conflictManagement: 0, commitment: 0, ethics: 0,
                            domainKnowledge: 0, guidanceCapacity: 0, labManagement: 0,
                        };

                        a.reviews.forEach(r => {
                            totalRatings.humanRelations += r.ratings.humanRelations;
                            totalRatings.conflictManagement += r.ratings.conflictManagement;
                            totalRatings.commitment += r.ratings.commitment;
                            totalRatings.ethics += r.ratings.ethics;
                            totalRatings.domainKnowledge += r.ratings.domainKnowledge;
                            totalRatings.guidanceCapacity += r.ratings.guidanceCapacity;
                            totalRatings.labManagement += r.ratings.labManagement;
                        });

                        const avg_ratings = {
                            humanRelations: totalRatings.humanRelations / review_count,
                            conflictManagement: totalRatings.conflictManagement / review_count,
                            commitment: totalRatings.commitment / review_count,
                            ethics: totalRatings.ethics / review_count,
                            domainKnowledge: totalRatings.domainKnowledge / review_count,
                            guidanceCapacity: totalRatings.guidanceCapacity / review_count,
                            labManagement: totalRatings.labManagement / review_count,
                        };
                        
                        return { ...a, review_count, avg_ratings };
                    });
                setFoundAdvisors(results);
            } else if (supabase) {
                const { data, error } = await supabase.rpc('search_advisors_with_reviews', { keyword: lowerCaseQuery });
                if (error) {
                    console.error("Error searching advisors:", error);
                    setFoundAdvisors([]);
                } else {
                    setFoundAdvisors(data || []);
                }
            }
            setLoading(false);
        };

        fetchAdvisors();
    }, [query]);

    const getReviewText = (count: number) => {
        if (count === 0) return t.searchResults.noReviews;
        if (count === 1) return `1 ${t.searchResults.review}`;
        return `${count} ${t.searchResults.reviews}`;
    }

    if (loading) {
        return <div className="text-center p-10">Buscando...</div>;
    }

    return (
        <div className="container mx-auto p-4 md:p-8">
            <h1 className="text-3xl font-bold text-white mb-2">{t.searchResults.title}</h1>
            <p className="text-slate-300 mb-8">{t.searchResults.resultsFor} <span className="font-semibold text-brand-yellow">"{query}"</span></p>

            {foundAdvisors.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {foundAdvisors.map(advisor => (
                        <AdvisorResultCard 
                            key={advisor.orcid} 
                            advisor={advisor} 
                            reviewText={getReviewText(advisor.review_count)} 
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 px-6 bg-slate-800 rounded-2xl border border-slate-700">
                    <SearchIcon className="w-12 h-12 mx-auto text-slate-500 mb-4" />
                    <h2 className="text-xl font-semibold text-white">{t.searchResults.noResults}</h2>
                    <p className="text-slate-400 mt-2">Tente pesquisar por outro nome, instituição ou área de atuação.</p>
                </div>
            )}
        </div>
    );
};

interface AdvisorResultCardProps {
    advisor: any;
    reviewText: string;
}

const AdvisorResultCard: React.FC<AdvisorResultCardProps> = ({ advisor, reviewText }) => {
    const t = useTranslations();
    
    const overallAverage = advisor.avg_ratings 
        ? Object.values(advisor.avg_ratings as Record<string, number>).reduce((a, b) => a + b, 0) / 7
        : 0;

    const criteria = advisor.avg_ratings ? [
        { key: 'humanRelations', icon: <HeartIcon className="w-4 h-4 text-red-400"/> },
        { key: 'conflictManagement', icon: <UserGroupIcon className="w-4 h-4 text-orange-400"/> },
        { key: 'commitment', icon: <CheckCircleIcon className="w-4 h-4 text-green-400"/> },
        { key: 'ethics', icon: <ScaleIcon className="w-4 h-4 text-blue-400"/> },
        { key: 'domainKnowledge', icon: <BrainIcon className="w-4 h-4 text-purple-400"/> },
        { key: 'guidanceCapacity', icon: <LightBulbIcon className="w-4 h-4 text-yellow-400"/> },
        { key: 'labManagement', icon: <BeakerIcon className="w-4 h-4 text-teal-400"/> },
    ] : [];

    return (
        <Link to={`/advisor/${advisor.orcid}`} className="block bg-slate-800 hover:bg-slate-700 p-6 rounded-xl shadow-md border border-slate-700 transition-all duration-300 transform hover:-translate-y-1 flex flex-col">
            {/* Header: Name, Institution, Area */}
            <div className="flex items-start gap-4">
                <div className="flex-shrink-0 bg-slate-700 w-14 h-14 flex items-center justify-center rounded-lg">
                    <UserIcon className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-white leading-tight">{advisor.name}</h3>
                    <div className="mt-2 space-y-1.5 text-sm text-slate-300">
                        <p className="flex items-center gap-2">
                            <BuildingIcon className="w-4 h-4 flex-shrink-0" />
                            <span>{t.translateData(advisor.institution)}</span>
                        </p>
                        <p className="flex items-center gap-2">
                            <BookOpenIcon className="w-4 h-4 flex-shrink-0" />
                            <span>{t.translateData(advisor.area)}</span>
                        </p>
                    </div>
                </div>
            </div>
            
            {/* Ratings Section */}
            <div className="mt-4 pt-4 border-t border-slate-700 flex flex-col flex-grow">
                {advisor.review_count > 0 && advisor.avg_ratings ? (
                    <>
                        <div className="space-y-2 flex-grow">
                            {criteria.map(({ key, icon }) => (
                                <div key={key} className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-2 text-slate-300 min-w-0">
                                        {icon}
                                        <span className="truncate" title={t.advisorPage.criteria[key as keyof typeof t.advisorPage.criteria].label}>
                                            {t.advisorPage.criteria[key as keyof typeof t.advisorPage.criteria].label}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 flex-shrink-0">
                                        <StarRating rating={advisor.avg_ratings[key]} size="w-4 h-4" />
                                        <span className="text-white font-semibold w-8 text-right">{advisor.avg_ratings[key].toFixed(1)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {/* Overall Average in Footer */}
                        <div className="mt-auto pt-4 flex justify-between items-center">
                            <div className="flex items-center gap-1.5">
                                <StarIcon className="w-5 h-5 text-yellow-400" />
                                <span className="text-white font-bold text-lg">{overallAverage.toFixed(1)}</span>
                                <span className="text-slate-400 text-sm">Média Geral</span>
                            </div>
                            <span className="text-sm text-slate-400">{reviewText}</span>
                        </div>
                    </>
                ) : (
                    <div className="text-sm text-slate-400 text-center flex items-center justify-center h-full flex-grow">{reviewText}</div>
                )}
            </div>
        </Link>
    );
}


export default SearchResultsPage;