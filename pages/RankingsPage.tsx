import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslations } from '../hooks/useTranslations';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';
import type { Advisor } from '../types';
import { TrendingUpIcon, StarIcon, BuildingIcon, BookOpenIcon, ArrowLeftIcon } from '../components/icons/Icons';
import ShareComponent from '../components/ShareComponent';
import { mockAdvisors } from '../data/mockData';

const RankingsPage: React.FC = () => {
    const t = useTranslations();
    const [searchParams, setSearchParams] = useSearchParams();

    const [filterOptions, setFilterOptions] = useState<{ institutions: string[], areas: string[] }>({ institutions: [], areas: [] });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
    const [rankedAdvisors, setRankedAdvisors] = useState<any[]>([]);
    const [hasSearched, setHasSearched] = useState(!!searchParams.get('q'));

    useEffect(() => {
        const fetchFilters = async () => {
            if (IS_PREVIEW_MODE) {
                const institutions = [...new Set(mockAdvisors.map(a => a.institution))].sort();
                const areas = [...new Set(mockAdvisors.map(a => a.area))].sort();
                setFilterOptions({ institutions, areas });
                setLoading(false);
            } else if (supabase) {
                setLoading(true);
                const { data, error } = await supabase.rpc('get_ranking_filters');
                if (error) {
                    console.error("Error fetching ranking filters:", error);
                } else if (data) {
                    setFilterOptions({
                        institutions: data.institutions.sort(),
                        areas: data.areas.sort(),
                    });
                }
                setLoading(false);
            }
        };
        fetchFilters();
    }, []);
    
    useEffect(() => {
        const fetchRanks = async () => {
            const queryParam = searchParams.get('q');
            if (!queryParam) {
                setRankedAdvisors([]);
                setHasSearched(false);
                setSearchQuery('');
                return;
            }

            setLoading(true);
            setHasSearched(true);
            setSearchQuery(queryParam);
            
            if (IS_PREVIEW_MODE) {
                const lowerCaseQuery = queryParam.toLowerCase();
                const advisorsToRank = mockAdvisors.filter(a =>
                    a.reviews.length > 0 && (
                    a.institution.toLowerCase().includes(lowerCaseQuery) ||
                    a.area.toLowerCase().includes(lowerCaseQuery))
                );
                
                const calculatedRanks = advisorsToRank.map(advisor => ({
                    ...advisor,
                    average_rating: advisor.reviews.reduce((acc, r) => acc + r.overallRating, 0) / advisor.reviews.length,
                    review_count: advisor.reviews.length
                }));
                
                calculatedRanks.sort((a, b) => b.average_rating - a.average_rating);
                setRankedAdvisors(calculatedRanks);

            } else if (supabase) {
                const { data, error } = await supabase.rpc('get_advisor_rankings', { filter_keyword: queryParam });
                if (error) {
                    console.error("Error fetching rankings:", error);
                    setRankedAdvisors([]);
                } else {
                    setRankedAdvisors(data || []);
                }
            }
            setLoading(false);
        };
        
        if (!loading) { // Only run fetchRanks after filters have been loaded
            fetchRanks();
        }
    }, [searchParams, loading]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newQuery = e.target.value;
        setSearchQuery(newQuery);
        if (newQuery.trim() === '') setSearchParams({});
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const query = searchQuery.trim();
        if (query) setSearchParams({ q: query });
        else setSearchParams({});
    };

    const getReviewText = (count: number) => {
        if (count === 1) return `1 ${t.searchResults.review}`;
        return `${count} ${t.searchResults.reviews}`;
    }

    const shareTitle = `Ranking de Orientadores para "${searchQuery}" no MeOrienta`;
    const shareText = `Confira o ranking dos orientadores mais bem avaliados para "${searchQuery}" na plataforma MeOrienta.`;

    return (
        <div className="container mx-auto p-4 md:p-8">
            <div className="text-center mb-6">
                <h1 className="text-4xl md:text-5xl font-bold text-white font-serif">{t.rankingsPage.title}</h1>
                <p className="text-lg text-slate-300 mt-2 max-w-2xl mx-auto">{t.rankingsPage.subtitle}</p>
            </div>
            
            <div className="max-w-3xl mx-auto mb-4 flex justify-between items-center">
                 <Link to="/" className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors w-fit">
                    <ArrowLeftIcon className="w-5 h-5" />
                    <span>{t.profile.backToHome}</span>
                </Link>
                {hasSearched && rankedAdvisors.length > 0 && (
                     <ShareComponent title={shareTitle} text={shareText} />
                )}
            </div>

            <form onSubmit={handleFormSubmit} className="max-w-3xl mx-auto bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-4 items-end mb-10">
                <div className="md:col-span-2">
                    <label htmlFor="search" className="block text-sm font-medium text-slate-300 mb-1">{t.rankingsPage.searchLabel}</label>
                    <input
                        id="search"
                        type="text"
                        list="search-list"
                        value={searchQuery}
                        onChange={handleSearchChange}
                        placeholder={t.rankingsPage.searchPlaceholder}
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2.5 text-white focus:ring-yellow-500 focus:border-yellow-500"
                    />
                    <datalist id="search-list">
                        {filterOptions.institutions.map(inst => <option key={inst} value={inst} />)}
                        {filterOptions.areas.map(area => <option key={area} value={area} />)}
                    </datalist>
                </div>
                <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2.5 px-4 rounded-lg transition duration-300 shadow-lg md:col-span-1">
                    {t.rankingsPage.viewRankingButton}
                </button>
            </form>

            <div className="max-w-4xl mx-auto">
                {loading && <div className="text-center text-slate-400">Carregando dados...</div>}
                {!loading && !hasSearched && (
                     <div className="text-center py-16 px-6 bg-slate-800 rounded-2xl border border-slate-700">
                        <TrendingUpIcon className="w-12 h-12 mx-auto text-slate-500 mb-4" />
                        <p className="text-slate-400 mt-2">{t.rankingsPage.initialPrompt}</p>
                     </div>
                )}
                {!loading && hasSearched && rankedAdvisors.length === 0 && (
                     <div className="text-center py-16 px-6 bg-slate-800 rounded-2xl border border-slate-700">
                        <p className="text-slate-400 mt-2">{t.rankingsPage.noResults}</p>
                     </div>
                )}
                {!loading && hasSearched && rankedAdvisors.length > 0 && (
                    <div className="space-y-4">
                        {rankedAdvisors.map((advisor, index) => (
                           <Link key={advisor.orcid} to={`/advisor/${advisor.orcid}`} state={{ fromRanking: true }} className="block bg-slate-800 hover:bg-slate-700 p-5 rounded-xl shadow-md border border-slate-700 transition-all duration-300 transform hover:-translate-y-1">
                               <div className="flex items-center gap-4">
                                   <div className="flex-shrink-0 w-12 text-3xl font-bold text-slate-500 text-center">
                                       #{index + 1}
                                   </div>
                                   <div className="flex-grow">
                                       <h3 className="text-xl font-bold text-white leading-tight">{advisor.name}</h3>
                                       <div className="mt-1 space-y-1 text-sm text-slate-300">
                                            <p className="flex items-center gap-2"><BuildingIcon className="w-4 h-4 flex-shrink-0" /><span>{t.translateData(advisor.institution)}</span></p>
                                            <p className="flex items-center gap-2"><BookOpenIcon className="w-4 h-4 flex-shrink-0" /><span>{t.translateData(advisor.area)}</span></p>
                                       </div>
                                   </div>
                                   <div className="flex-shrink-0 flex flex-col items-end">
                                       <div className="flex items-center gap-1">
                                           <StarIcon className="w-5 h-5 text-yellow-400" />
                                           <span className="text-white font-bold text-lg">{advisor.average_rating.toFixed(1)}</span>
                                       </div>
                                       <span className="text-xs text-slate-400">{getReviewText(advisor.review_count)}</span>
                                   </div>
                               </div>
                           </Link>
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
};

export default RankingsPage;