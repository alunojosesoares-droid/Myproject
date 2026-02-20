import React, { useState, useEffect } from 'react';
import type { Advisor } from '../types';
import { fetchOrcidData } from '../api/orcid';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';
import { mockAdvisors } from '../data/mockData';

type AdvisorSummary = Pick<Advisor, 'orcid' | 'name' | 'institution' | 'area'>;

export const useOrcidData = (orcid: string) => {
  const [advisorSummary, setAdvisorSummary] = useState<AdvisorSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orcid) {
        setLoading(false);
        return;
    }
    
    setLoading(true);
    setError(null);

    const getAdvisorSummary = async () => {
      try {
        if (IS_PREVIEW_MODE) {
            const foundAdvisor = mockAdvisors.find(a => a.orcid === orcid);
            if(foundAdvisor) {
                setAdvisorSummary(foundAdvisor);
            } else {
                 const orcidInfo = await fetchOrcidData(orcid);
                if (orcidInfo.error) {
                    setError(orcidInfo.error);
                } else {
                    setAdvisorSummary({ orcid, ...orcidInfo });
                }
            }
        } else if (supabase) {
            const { data, error: dbError } = await supabase
              .from('advisors')
              .select('orcid, name, institution, area')
              .eq('orcid', orcid)
              .single();
            
            if (dbError && dbError.code !== 'PGRST116') throw dbError;
            
            if (data) {
              setAdvisorSummary(data);
            } else {
              const orcidInfo = await fetchOrcidData(orcid);
              if (orcidInfo.error) {
                setError(orcidInfo.error);
                return;
              }
              setAdvisorSummary({
                orcid: orcid,
                ...orcidInfo,
              });
            }
        }
      } catch (e: any) {
        setError(e.message || "Ocorreu um erro desconhecido ao buscar os dados.");
      } finally {
        setLoading(false);
      }
    };

    getAdvisorSummary();

  }, [orcid]);

  return { advisorSummary, loading, error };
};
