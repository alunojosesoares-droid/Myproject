import React, { useState, useEffect, useCallback } from 'react';
import type { Advisor, Review, User } from '../types';
import { fetchOrcidData } from '../api/orcid';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';
import { mockAdvisors } from '../data/mockData';

export const registerNewAdvisor = async (advisorData: Omit<Advisor, 'reviews' | 'id' | 'views'>) => {
  if (IS_PREVIEW_MODE) {
    if (!mockAdvisors.find(a => a.orcid === advisorData.orcid)) {
      mockAdvisors.push({ ...advisorData, reviews: [] });
    }
    return;
  }
  if (!supabase) return;
  const { error } = await supabase
    .from('advisors')
    .insert({
      orcid: advisorData.orcid,
      name: advisorData.name,
      institution: advisorData.institution,
      area: advisorData.area,
    });
  
  if (error) {
    console.error("Error registering new advisor:", error);
  }
};

const mapReviewData = (review: any): Review => ({
  id: review.id,
  author: review.is_anonymous ? 'Anônimo' : `${review.profiles.first_name} ${review.profiles.last_name}`,
  authorPhotoUrl: review.is_anonymous ? undefined : review.profiles.photo_url,
  date: new Date(review.created_at).toISOString().split('T')[0],
  comment: review.comment,
  ratings: review.ratings,
  overallRating: review.overall_rating,
  authorRole: review.profiles.primary_role,
  authorInstitution: review.profiles.institution,
  isAnonymous: review.is_anonymous,
  authorVerified: review.profiles.is_verified,
  status: review.status,
});

export const useAdvisorData = (orcid: string) => {
  const [advisor, setAdvisor] = useState<Advisor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getAdvisor = useCallback(async () => {
    if (!orcid) {
        setLoading(false);
        return;
    }
    setLoading(true);
    setError(null);
    
    if (IS_PREVIEW_MODE) {
        const foundAdvisor = mockAdvisors.find(a => a.orcid === orcid);
        if (foundAdvisor) {
          setAdvisor(foundAdvisor);
        } else {
          const orcidInfo = await fetchOrcidData(orcid);
          if (orcidInfo.error) {
              setError(orcidInfo.error);
          } else {
              const newAdvisor: Advisor = { orcid, ...orcidInfo, reviews: [], views: 1 };
              setAdvisor(newAdvisor);
          }
        }
        setLoading(false);
        return;
    }

    if (!supabase) {
      setError("Supabase client not available.");
      setLoading(false);
      return;
    }

    try {
      const { data: advisorData, error: advisorError } = await supabase
        .from('advisors')
        .select('*')
        .eq('orcid', orcid)
        .single();
      
      if (advisorData) {
        await supabase.rpc('increment_advisor_view', { orcid_in: orcid });

        const { data: reviewsData, error: reviewsError } = await supabase
          .from('reviews')
          .select(`*, profiles (first_name, last_name, primary_role, institution, photo_url, is_verified, is_anonymous)`)
          .eq('advisor_id', advisorData.id)
          .order('created_at', { ascending: false });

        if (reviewsError) throw reviewsError;
        
        const mappedReviews = reviewsData ? reviewsData.map(mapReviewData) : [];
        setAdvisor({ ...advisorData, views: (advisorData.views || 0) + 1, reviews: mappedReviews });

      } else {
        const orcidInfo = await fetchOrcidData(orcid);
        if (orcidInfo.error) {
            setError(orcidInfo.error);
            return;
        }
        const newAdvisor: Advisor = {
          orcid: orcid,
          ...orcidInfo,
          reviews: [],
          views: 1,
        };
        setAdvisor(newAdvisor);
      }
    } catch (e: any) {
      setError(e.message || "Ocorreu um erro desconhecido ao buscar dados do orientador.");
    } finally {
      setLoading(false);
    }
  }, [orcid]);

  useEffect(() => {
    getAdvisor();
  }, [getAdvisor]);

  const addReview = useCallback(async (newReview: Omit<Review, 'id' | 'author' | 'date' | 'authorPhotoUrl'>, user: User) => {
    if (!advisor) return;

    if (IS_PREVIEW_MODE) {
      const fullReview: Review = {
        id: `review-${Date.now()}`,
        author: user.isAnonymous ? 'Anônimo' : `${user.firstName} ${user.lastName}`,
        authorPhotoUrl: user.isAnonymous ? undefined : user.photoUrl,
        date: new Date().toISOString().split('T')[0],
        ...newReview
      };
      const advisorIndex = mockAdvisors.findIndex(a => a.orcid === advisor.orcid);
      if (advisorIndex !== -1) {
        mockAdvisors[advisorIndex].reviews.unshift(fullReview);
        setAdvisor({ ...mockAdvisors[advisorIndex] });
      } else {
         const newAdvisorEntry = { ...advisor, reviews: [fullReview] };
         mockAdvisors.push(newAdvisorEntry);
         setAdvisor(newAdvisorEntry);
      }
      return;
    }

    if (!supabase) return;
    try {
      let advisorId = advisor.id;
      if (!advisorId) {
        const { data: newAdvisor, error: insertError } = await supabase
          .from('advisors')
          .insert({ orcid: advisor.orcid, name: advisor.name, institution: advisor.institution, area: advisor.area })
          .select('id')
          .single();
        if (insertError) throw insertError;
        advisorId = newAdvisor.id;
      }

      const { error: reviewError } = await supabase
        .from('reviews')
        .insert({
          advisor_id: advisorId,
          author_id: user.id,
          comment: newReview.comment,
          ratings: newReview.ratings,
          overall_rating: newReview.overallRating,
          is_anonymous: newReview.isAnonymous,
          status: 'visible'
        });

      if (reviewError) throw reviewError;
      await getAdvisor();
    } catch (e: any) {
      console.error("Error adding review:", e);
      alert(e.message);
    }
  }, [advisor, getAdvisor]);

  const updateReview = useCallback(async (reviewId: string, updatedData: Omit<Review, 'id' | 'author' | 'date' | 'authorPhotoUrl'>) => {
    if (IS_PREVIEW_MODE) {
        const advisorIndex = mockAdvisors.findIndex(a => a.orcid === advisor?.orcid);
        if (advisorIndex !== -1) {
            const reviewIndex = mockAdvisors[advisorIndex].reviews.findIndex(r => r.id === reviewId);
            if (reviewIndex !== -1) {
                const originalReview = mockAdvisors[advisorIndex].reviews[reviewIndex];
                mockAdvisors[advisorIndex].reviews[reviewIndex] = { ...originalReview, ...updatedData };
                setAdvisor({ ...mockAdvisors[advisorIndex] });
            }
        }
        return;
    }
    if (!supabase) return;
    try {
      const { error } = await supabase
        .from('reviews')
        .update({
          comment: updatedData.comment,
          ratings: updatedData.ratings,
          overall_rating: updatedData.overallRating,
          is_anonymous: updatedData.isAnonymous,
        })
        .eq('id', reviewId);
      
      if (error) throw error;
      await getAdvisor();
    } catch(e: any) {
      console.error("Error updating review:", e);
      alert(e.message);
    }
  }, [advisor, getAdvisor]);
  
  const reportReview = useCallback(async (reviewId: string) => {
    if (IS_PREVIEW_MODE) {
        if (advisor) {
            const updatedReviews = advisor.reviews.map(r => r.id === reviewId ? { ...r, status: 'reported' as 'reported' } : r);
            setAdvisor(prev => prev ? { ...prev, reviews: updatedReviews } : null);
        }
        return;
    }
    if (!supabase) return;
    try {
      const { error } = await supabase.rpc('report_review', {
        review_id_to_report: reviewId,
      });
      
      if (error) throw error;
      
      // Update UI immediately after successful report
      setAdvisor(prev => {
        if (!prev) return null;
        const updatedReviews = prev.reviews.map(r => 
            r.id === reviewId ? { ...r, status: 'reported' as 'reported' } : r
        );
        return { ...prev, reviews: updatedReviews };
      });

    } catch(e: any) {
      console.error("Error reporting review:", e);
      alert(e.message);
    }
  }, [advisor, getAdvisor]);

  return { advisor, addReview, updateReview, reportReview, loading, error };
};