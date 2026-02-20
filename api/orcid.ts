import type { Advisor } from '../types';

type AdvisorInfo = Pick<Advisor, 'name' | 'institution' | 'area'>;
type OrcidApiResponse = AdvisorInfo & { error?: string };

const CACHE_PREFIX = 'orcid-data-';

export const fetchOrcidData = async (orcid: string): Promise<OrcidApiResponse> => {
    const cacheKey = `${CACHE_PREFIX}${orcid}`;
    
    // 1. Check cache first
    try {
        const cachedData = sessionStorage.getItem(cacheKey);
        if (cachedData) {
            const parsedData = JSON.parse(cachedData) as OrcidApiResponse;
            // Only return from cache if it was a successful fetch, not an error.
            if (!parsedData.error) {
                return parsedData;
            }
        }
    } catch (e) {
        console.error("Error reading ORCID data from sessionStorage:", e);
    }

    // 2. If not in cache, fetch from the official ORCID API
    try {
        const response = await fetch(`https://pub.orcid.org/v3.0/${orcid}`, {
            headers: {
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`API do ORCID respondeu com o status ${response.status}`);
        }

        const data = await response.json();

        // Extract Name from response
        const person = data.person;
        const givenName = person.name['given-names']?.value || '';
        const familyName = person.name['family-name']?.value || '';
        const name = `${givenName} ${familyName}`.trim();

        if (!name) {
             return { name: '', institution: '', area: '', error: `Não foi possível encontrar o perfil para o ORCID ${orcid}. Verifique se o ID está correto.` };
        }

        // Extract latest Institution
        const affiliations = data['activities-summary']?.['employments']?.['affiliation-group'] || [];
        let latestInstitution = '';
        if (affiliations.length > 0) {
            // The API may not guarantee chronological order, so we find the one with no end-date or the most recent start-date.
            const summaries = affiliations.flatMap((group: any) => group.summaries.map((s: any) => s['employment-summary']));
            summaries.sort((a: any, b: any) => {
                const aStartDate = a['start-date'];
                const bStartDate = b['start-date'];
                if (!aStartDate) return 1;
                if (!bStartDate) return -1;
                return (new Date(bStartDate.year.value, bStartDate.month?.value-1, bStartDate.day?.value)).getTime() - 
                       (new Date(aStartDate.year.value, aStartDate.month?.value-1, aStartDate.day?.value)).getTime();
            });
            const currentAffiliation = summaries.find((s: any) => !s['end-date']) || summaries[0];
            if (currentAffiliation) {
                latestInstitution = currentAffiliation.organization.name;
            }
        }

        // Extract Area from keywords
        const keywords = data.person.keywords?.keyword.map((k: any) => k.content).join(', ') || '';

        const result: AdvisorInfo = {
            name: name,
            institution: latestInstitution,
            area: keywords,
        };

        // 3. Cache the successful result
        try {
            sessionStorage.setItem(cacheKey, JSON.stringify(result));
        } catch (e) {
            console.error("Error saving ORCID data to sessionStorage:", e);
        }

        return result;

    } catch (e: any) {
        console.error("Error fetching from ORCID API:", e);
        const errorMessage = `Não foi possível buscar os dados do ORCID. Verifique o ID e tente novamente.`;
        // Do not cache errors.
        return { name: '', institution: '', area: '', error: errorMessage };
    }
};