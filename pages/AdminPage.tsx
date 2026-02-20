import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTranslations } from '../hooks/useTranslations';
import { CheckCircleIcon, XCircleIcon, UserIcon, ExternalLinkIcon } from '../components/icons/Icons';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';
import { mockCommunityStories } from '../data/stories';

// Simple function to extract ORCID from a URL
const extractOrcidFromUrl = (url: string): string | null => {
    if (!url) return null;
    try {
        const urlObject = new URL(url);
        const pathParts = urlObject.pathname.split('/').filter(part => part);
        const orcidRegex = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/;
        // Find the last part that matches the ORCID format
        for (let i = pathParts.length - 1; i >= 0; i--) {
            if (orcidRegex.test(pathParts[i])) {
                return pathParts[i];
            }
        }
        return null;
    } catch (e) {
        // Handle cases where the URL is not valid
        const orcidRegex = /(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/;
        const match = url.match(orcidRegex);
        return match ? match[0] : null;
    }
};


const AdminDashboardPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const t = useTranslations();
    const [pendingStories, setPendingStories] = useState<any[]>([]);
    const [pendingSuggestions, setPendingSuggestions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchPendingItems = async () => {
        setLoading(true);
        if (IS_PREVIEW_MODE) {
            setPendingStories(mockCommunityStories.filter(s => s.status === 'pending'));
            // In preview, we don't have a mock suggestions table, so it will be empty.
            setPendingSuggestions([]);
        } else if (supabase) {
            const [storiesResponse, suggestionsResponse] = await Promise.all([
                supabase.from('stories').select(`*, profiles (*)`).eq('status', 'pending'),
                supabase.from('advisor_suggestions').select(`*`).eq('approved', false)
            ]);

            if (storiesResponse.error) console.error("Error fetching pending stories:", storiesResponse.error);
            else setPendingStories(storiesResponse.data || []);

            if (suggestionsResponse.error) console.error("Error fetching pending suggestions:", suggestionsResponse.error);
            else setPendingSuggestions(suggestionsResponse.data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        if (user?.email !== 'admin@meorienta.com') {
            navigate('/');
            return;
        }
        fetchPendingItems();
    }, [user, navigate]);

    const handleStoryApproval = async (id: string, newStatus: 'visible' | 'rejected') => {
        if (IS_PREVIEW_MODE) {
            const storyIndex = mockCommunityStories.findIndex(s => s.id === id);
            if (storyIndex > -1) mockCommunityStories[storyIndex].status = newStatus;
        } else if (supabase) {
            const { error } = await supabase.from('stories').update({ status: newStatus }).eq('id', id);
            if (error) console.error(`Error updating story ${id}:`, error);
        }
        fetchPendingItems();
    };
    
    const handleSuggestionApproval = async (suggestion: any) => {
        const orcid = suggestion.orcid;
        if (!orcid) {
            alert('Sugestão inválida. Não contém um ORCID.');
            return;
        }

        if (IS_PREVIEW_MODE) {
            alert(`MODO DE PREVIEW: Perfil para ${suggestion.name} com ORCID ${orcid} seria criado.`);
        } else if (supabase) {
            // 1. Check if advisor already exists
            const { data: existingAdvisor, error: checkError } = await supabase
                .from('advisors')
                .select('id')
                .eq('orcid', orcid)
                .single();

            if (checkError && checkError.code !== 'PGRST116') { // PGRST116 means no rows found, which is fine
                alert(`Erro ao verificar orientador: ${checkError.message}`);
                return;
            }

            if (existingAdvisor) {
                alert(`Orientador com ORCID ${orcid} já existe. A sugestão será marcada como aprovada.`);
            } else {
                // 2. Create new advisor if not exists
                const { error: insertError } = await supabase
                    .from('advisors')
                    .insert({
                        orcid: orcid,
                        name: suggestion.name,
                        institution: suggestion.institution,
                        area: suggestion.area
                    });

                if (insertError) {
                    alert(`Erro ao criar perfil: ${insertError.message}`);
                    return;
                }
            }

            // 3. Update suggestion status
            const { error: updateError } = await supabase
                .from('advisor_suggestions')
                .update({ approved: true })
                .eq('id', suggestion.id);

            if (updateError) {
                alert(`Erro ao atualizar status da sugestão: ${updateError.message}`);
            } else {
                alert(t.admin.suggestions.profileCreatedSuccess);
            }
        }
        fetchPendingItems();
    };

    const handleSuggestionRejection = async (id: string) => {
        if (IS_PREVIEW_MODE) {
             alert(`MODO DE PREVIEW: Sugestão ${id} seria rejeitada.`);
        } else if (supabase) {
            const { error } = await supabase.from('advisor_suggestions').delete().eq('id', id);
            if (error) alert(`Erro ao rejeitar sugestão: ${error.message}`);
            else alert(t.admin.suggestions.suggestionRejectedSuccess);
        }
        fetchPendingItems();
    };


    if (user?.email !== 'admin@meorienta.com') return null;

    const displayableStories = IS_PREVIEW_MODE ? pendingStories.map(story => ({
        ...story, profiles: { name: story.authorName, photo_url: story.authorPhotoUrl, primary_role: story.authorRole.split(' - ')[0], institution: story.authorRole.split(' - ')[1] }, created_at: story.date,
    })) : pendingStories;

    return (
        <div className="container mx-auto p-4 md:p-8">
            <h1 className="text-4xl font-bold text-white font-serif text-center mb-10">{t.admin.title}</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Pending Stories Section */}
                <div>
                    <h2 className="text-2xl font-bold text-white mb-4 border-b border-slate-700 pb-2">{t.admin.subtitle}</h2>
                    {loading ? <p className="text-slate-400">Carregando...</p> : displayableStories.length > 0 ? (
                        <div className="space-y-6">
                            {displayableStories.map(story => (
                                <div key={story.id} className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-4">
                                            {story.profiles.photo_url ? <img src={story.profiles.photo_url} alt={story.profiles.name} className="w-12 h-12 rounded-full object-cover" /> : <div className="w-12 h-12 bg-slate-700 flex items-center justify-center rounded-full"><UserIcon className="w-6 h-6 text-slate-400" /></div>}
                                            <div>
                                                <h3 className="text-lg font-bold text-white">{story.profiles.name}</h3>
                                                <p className="text-sm text-slate-400">{story.profiles.primary_role} - {story.profiles.institution}</p>
                                            </div>
                                        </div>
                                        <p className="text-xs text-slate-500 flex-shrink-0 ml-2">{new Date(story.created_at).toLocaleString('pt-BR')}</p>
                                    </div>
                                    <p className="text-slate-300 bg-slate-900/50 p-4 rounded-md border border-slate-600">"{story.story}"</p>
                                    <div className="flex justify-end gap-4 mt-4">
                                        <button onClick={() => handleStoryApproval(story.id, 'rejected')} className="flex items-center gap-2 bg-red-800/80 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg"><XCircleIcon className="w-5 h-5" /><span>{t.admin.reject}</span></button>
                                        <button onClick={() => handleStoryApproval(story.id, 'visible')} className="flex items-center gap-2 bg-green-700/90 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg"><CheckCircleIcon className="w-5 h-5" /><span>{t.admin.approve}</span></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : ( <div className="text-center py-10 px-6 bg-slate-800 rounded-2xl border border-slate-700"><p className="text-slate-400">{t.admin.noPending}</p></div> )}
                </div>
                {/* Pending Suggestions Section */}
                <div>
                    <h2 className="text-2xl font-bold text-white mb-4 border-b border-slate-700 pb-2">{t.admin.suggestions.title}</h2>
                    {loading ? <p className="text-slate-400">Carregando...</p> : pendingSuggestions.length > 0 ? (
                         <div className="space-y-6">
                            {pendingSuggestions.map(s => (
                                <div key={s.id} className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="text-lg font-bold text-white">{s.name}</h3>
                                        <p className="text-xs text-slate-500 flex-shrink-0 ml-2">{new Date(s.created_at).toLocaleString('pt-BR')}</p>
                                    </div>
                                    <div className="space-y-2 text-sm text-slate-300 bg-slate-900/50 p-4 rounded-md border border-slate-600">
                                        <p><strong>Instituição:</strong> {s.institution}</p>
                                        <p><strong>Área:</strong> {s.area || 'Não informada'}</p>
                                        <p className="flex items-center gap-2"><strong>ORCID:</strong> <a href={`https://orcid.org/${s.orcid}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline truncate flex items-center gap-1">{s.orcid} <ExternalLinkIcon className="w-4 h-4" /></a></p>
                                    </div>
                                    <div className="flex justify-end gap-4 mt-4">
                                        <button onClick={() => handleSuggestionRejection(s.id)} className="flex items-center gap-2 bg-red-800/80 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg"><XCircleIcon className="w-5 h-5" /><span>{t.admin.suggestions.reject}</span></button>
                                        <button onClick={() => handleSuggestionApproval(s)} className="flex items-center gap-2 bg-blue-700/90 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg"><CheckCircleIcon className="w-5 h-5" /><span>{t.admin.suggestions.createProfile}</span></button>
                                    </div>
                                </div>
                            ))}
                         </div>
                    ) : ( <div className="text-center py-10 px-6 bg-slate-800 rounded-2xl border border-slate-700"><p className="text-slate-400">{t.admin.suggestions.noPending}</p></div> )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboardPage;