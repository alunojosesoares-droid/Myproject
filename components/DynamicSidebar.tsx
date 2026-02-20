import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { IS_PREVIEW_MODE } from '../config';
import { mockAdvisors } from '../data/mockData';
import { supabase } from '../lib/supabaseClient';
import { StarIcon, UserIcon, TrendingUpIcon, LightBulbIcon, PencilIcon, UserGroupIcon } from './icons/Icons';
import { useLanguage } from '../contexts/LanguageContext';
import { useTranslations } from '../hooks/useTranslations';

interface DynamicData {
  featuredAdvisor: any | null;
  stats: {
    reviewCount: number;
    advisorCount: number;
  };
  funFact: string;
}

const DynamicSidebar: React.FC = () => {
  const [data, setData] = useState<DynamicData | null>(null);
  const [loading, setLoading] = useState(true);
  const { language } = useLanguage();
  const t = useTranslations();

  useEffect(() => {
    const fetchDynamicData = async () => {
      setLoading(true);
      let featuredAdvisor: any = null;
      let reviewCount = 0;
      let advisorCount = 0;
      let funFact = '';

      try {
        if (IS_PREVIEW_MODE) {
            const advisorsWithStats = mockAdvisors
                .filter(a => a.reviews && a.reviews.length > 0)
                .map(a => {
                    const totalRating = a.reviews.reduce((acc, r) => acc + r.overallRating, 0);
                    const review_count = a.reviews.length;
                    const average_rating = totalRating / review_count;
                    return { ...a, average_rating, review_count };
                });

            if (advisorsWithStats.length > 0) {
                advisorsWithStats.sort((a, b) => {
                    const ratingDiff = b.average_rating - a.average_rating;
                    if (ratingDiff !== 0) return ratingDiff;
                    return (b.views || 0) - (a.views || 0);
                });
                featuredAdvisor = advisorsWithStats[0];
            }
            
            reviewCount = mockAdvisors.reduce((acc, a) => acc + a.reviews.length, 0);
            advisorCount = mockAdvisors.length;

        } else if (supabase) {
            const { data: rankedAdvisors, error: rankedAdvisorsError } = await supabase
                .rpc('get_advisors_with_reviews_for_ranking');
            
            if (rankedAdvisorsError) {
                console.error("Error fetching ranked advisors:", rankedAdvisorsError);
            } else if (rankedAdvisors && rankedAdvisors.length > 0) {
                rankedAdvisors.sort((a, b) => (b.average_rating || 0) - (a.average_rating || 0));

                const topCandidates = rankedAdvisors.slice(0, 10);
                const topOrcids = topCandidates.map(a => a.orcid);

                const { data: viewsData, error: viewsError } = await supabase
                    .from('advisors')
                    .select('orcid, views')
                    .in('orcid', topOrcids);

                if (viewsError) {
                    console.error("Error fetching advisor views:", viewsError);
                    featuredAdvisor = topCandidates[0];
                } else {
                    const viewsMap = new Map(viewsData.map(v => [v.orcid, v.views]));
                    const candidatesWithViews = topCandidates.map(a => ({
                        ...a,
                        views: viewsMap.get(a.orcid) || 0,
                    }));

                    candidatesWithViews.sort((a, b) => {
                        const ratingDiff = (b.average_rating || 0) - (a.average_rating || 0);
                        if (ratingDiff !== 0) return ratingDiff;
                        return (b.views || 0) - (a.views || 0);
                    });
                    
                    featuredAdvisor = candidatesWithViews[0];
                }
            }

            const { count: revCount, error: revError } = await supabase.from('reviews').select('*', { count: 'exact', head: true });
            if (revError) console.error("Error fetching review count:", revError);
            else reviewCount = revCount || 0;

            const { count: advCount, error: advError } = await supabase.from('advisors').select('*', { count: 'exact', head: true });
            if (advError) console.error("Error fetching advisor count:", advError);
            else advisorCount = advCount || 0;
        }

        const getFallbackFunFact = (lang: string) => {
            switch (lang) {
                case 'en':
                    return "The European honeybee can fly at speeds of up to 15 mph (24 km/h).";
                case 'es':
                    return "La abeja melífera europea puede volar a velocidades de hasta 24 km/h.";
                default: // 'pt'
                    return "A abelha-europeia pode voar a uma velocidade de até 24 km/h.";
            }
        };
        
        // Use fallback fact directly instead of calling Gemini API
        funFact = getFallbackFunFact(language);

        setData({
          featuredAdvisor,
          stats: { reviewCount, advisorCount },
          funFact,
        });
      } catch (e) {
        console.error("Failed to fetch dynamic sidebar data:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchDynamicData();
  }, [language, t]);

  if (loading) {
    return <SidebarSkeleton />;
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {data.featuredAdvisor && <FeaturedAdvisorCard advisor={data.featuredAdvisor} />}
      <CommunityStatsCard stats={data.stats} />
      <FunFactCard fact={data.funFact} />
    </div>
  );
};

const FeaturedAdvisorCard: React.FC<{ advisor: any }> = ({ advisor }) => {
  const t = useTranslations();
  return (
    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
      <h3 className="font-bold text-base text-white mb-2 flex items-center gap-2">
          <StarIcon className="w-4 h-4 text-yellow-400" />
          {t.sidebar.featured}
      </h3>
      <Link to={`/advisor/${advisor.orcid}`} className="block p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors">
          <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-600 flex items-center justify-center rounded-full flex-shrink-0">
                  <UserIcon className="w-6 h-6 text-slate-400" />
              </div>
              <div className="min-w-0">
                  <p className="font-semibold text-sm text-white truncate">{advisor.name}</p>
                  <p className="text-xs text-slate-400 truncate">{t.translateData(advisor.institution)}</p>
                  <div className="flex items-center gap-1 text-xs mt-1">
                      <StarIcon className="w-3 h-3 text-yellow-400" />
                      <span className="font-bold text-white text-xs">{(advisor.average_rating || 0).toFixed(1)}</span>
                      <span className="text-slate-500 text-xs">({advisor.review_count} {advisor.review_count === 1 ? t.sidebar.evaluation : t.sidebar.evaluations})</span>
                  </div>
              </div>
          </div>
      </Link>
    </div>
  );
};

const CommunityStatsCard: React.FC<{ stats: DynamicData['stats'] }> = ({ stats }) => {
    const t = useTranslations();
    return (
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <h3 className="font-bold text-base text-white mb-3 flex items-center gap-2">
                <TrendingUpIcon className="w-4 h-4 text-green-400" />
                {t.sidebar.communityImpact}
            </h3>
            <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-slate-700/50 p-3 rounded-lg">
                    <PencilIcon className="w-5 h-5 text-blue-400 mx-auto mb-1" />
                    <p className="text-xl font-bold text-white">{stats.reviewCount}</p>
                    <p className="text-xs text-slate-400">{t.sidebar.reviews}</p>
                </div>
                <div className="bg-slate-700/50 p-3 rounded-lg">
                    <UserGroupIcon className="w-5 h-5 text-purple-400 mx-auto mb-1" />
                    <p className="text-xl font-bold text-white">{stats.advisorCount}</p>
                    <p className="text-xs text-slate-400">{t.sidebar.members}</p>
                </div>
            </div>
        </div>
    );
};


const FunFactCard: React.FC<{ fact: string }> = ({ fact }) => {
    const t = useTranslations();
    return (
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <h3 className="font-bold text-base text-white mb-2 flex items-center gap-2">
                <LightBulbIcon className="w-4 h-4 text-blue-400" />
                {t.sidebar.didYouKnow}
            </h3>
            <p className="text-xs text-slate-300 italic">
                "{fact || t.sidebar.loadingFact}"
            </p>
        </div>
    );
};

const SidebarSkeleton: React.FC = () => (
    <div className="space-y-6 animate-pulse">
        {/* Featured Advisor Skeleton */}
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <div className="h-4 bg-slate-700 rounded w-2/4 mb-2"></div>
            <div className="p-3 bg-slate-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-600 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                        <div className="h-3 bg-slate-600 rounded w-3/4"></div>
                        <div className="h-2 bg-slate-600 rounded w-1/2"></div>
                    </div>
                </div>
            </div>
        </div>
        {/* Community Stats Skeleton */}
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <div className="h-4 bg-slate-700 rounded w-3/5 mb-3"></div>
            <div className="grid grid-cols-2 gap-2">
                <div className="h-20 bg-slate-700/50 rounded-lg"></div>
                <div className="h-20 bg-slate-700/50 rounded-lg"></div>
            </div>
        </div>
        {/* Fun Fact Skeleton */}
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <div className="h-4 bg-slate-700 rounded w-1/3 mb-2"></div>
            <div className="space-y-2">
                <div className="h-2 bg-slate-700 rounded"></div>
                <div className="h-2 bg-slate-700 rounded w-5/6"></div>
            </div>
        </div>
    </div>
);


export default DynamicSidebar;