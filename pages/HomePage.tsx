

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslations } from '../hooks/useTranslations';
import { SearchIcon, PaperAirplaneIcon, XIcon, CheckCircleIcon, EnvelopeIcon } from '../components/icons/Icons'; // Adicionado EnvelopeIcon
import TopRanked from '../components/TopRanked';
import { Testimonials } from '../components/Testimonials';
import CommunityStories from '../components/CommunityStories';
import { IS_PREVIEW_MODE } from '../config';
import { mockAdvisors } from '../data/mockData';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext'; // Importar useAuth para pegar o email do usuário
// import { Helmet } from 'react-helmet-async';

const extractOrcidFromUrl = (url: string): string | null => {
    if (!url) return null;
    try {
        const urlObject = new URL(url);
        const pathParts = urlObject.pathname.split('/').filter(part => part);
        const orcidRegex = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/;
        for (let i = pathParts.length - 1; i >= 0; i--) {
            if (orcidRegex.test(pathParts[i])) {
                return pathParts[i];
            }
        }
        return null;
    } catch (e) {
        const orcidRegex = /(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/;
        const match = url.match(orcidRegex);
        return match ? match[0] : null;
    }
};

interface SuggestAdvisorModalProps {
  onClose: () => void;
}

const SuggestAdvisorModal: React.FC<SuggestAdvisorModalProps> = ({ onClose }) => {
    const t = useTranslations();
    const { user } = useAuth(); // Usar o contexto de autenticação
    const [suggestorEmail, setSuggestorEmail] = useState(user?.email || ''); // Pré-preencher com o email do usuário
    const [link, setLink] = useState(''); // O link ORCID do orientador
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitError('');

        if (!suggestorEmail.trim()) {
            setSubmitError("Por favor, informe seu e-mail institucional.");
            setIsSubmitting(false);
            return;
        }

        const orcid = extractOrcidFromUrl(link);
        if (!orcid) {
            setSubmitError("O link fornecido não é um ORCID válido. O formato deve ser como '0000-0001-2345-6789' ou uma URL contendo-o.");
            setIsSubmitting(false);
            return;
        }

        try {
            if (IS_PREVIEW_MODE) {
                console.log('--- MODO DE PREVIEW: SUGESTÃO ENVIADA ---');
                console.log({ suggestorEmail, orcid, approved: false });
                await new Promise(resolve => setTimeout(resolve, 500)); // Simula a rede
            } else if (supabase) {
                const { error } = await supabase
                    .from('advisor_suggestions')
                    .insert({ 
                        suggestor_email: suggestorEmail.trim(), // Novo campo
                        orcid,
                        // Os campos name, institution e area agora são null/vazios na sugestão inicial
                        name: '', 
                        institution: '', 
                        area: '',
                        approved: false 
                    });
                if (error) {
                    throw error;
                }
            }
            
            setIsSubmitted(true); // Move to success state

        } catch (error: any) {
            console.error("Error submitting suggestion:", error);
            setSubmitError("Houve um erro ao enviar sua sugestão. Por favor, tente novamente.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="relative bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-700 animate-fade-in-up"
                onClick={(e) => e.stopPropagation()}
                style={{ animation: 'fade-in-up 0.3s ease-out forwards' }}
            >
                {!isSubmitted && (
                     <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors" aria-label={t.profile.cancel}>
                        <XIcon className="w-6 h-6" />
                    </button>
                )}

                <div className="p-6 md:p-8">
                    {isSubmitted ? (
                         <div className="text-center py-8 flex flex-col items-center justify-center">
                            <CheckCircleIcon className="w-16 h-16 text-green-400 mb-4" />
                            <h2 className="text-2xl font-bold text-white font-serif">{t.home.suggestModal.successTitle}</h2>
                            <p className="text-slate-400 mt-2">{t.home.suggestModal.successBody}</p>
                            <button onClick={onClose} className="mt-6 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg transition-colors">
                                {t.admin.email_moderation_close}
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="text-center mb-6">
                                <h2 className="text-2xl font-bold text-white font-serif">{t.home.suggestModal.title}</h2>
                                <p className="text-slate-400 mt-2">{t.home.suggestModal.subtitle}</p>
                            </div>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Campo para o e-mail institucional do usuário */}
                                <div>
                                    <label htmlFor="suggestor-email" className="block text-sm font-medium text-slate-200 mb-1 flex items-center gap-2">
                                        <EnvelopeIcon className="w-4 h-4" />
                                        {t.home.suggestModal.suggestorEmailLabel}
                                    </label>
                                    <input
                                        type="email"
                                        id="suggestor-email"
                                        value={suggestorEmail}
                                        onChange={(e) => setSuggestorEmail(e.target.value)}
                                        placeholder={t.login.emailPlaceholder}
                                        required
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-yellow-500 focus:border-yellow-500 read-only:bg-slate-700 read-only:cursor-not-allowed"
                                        readOnly={!!user} // Se o usuário está logado, o email é apenas para leitura
                                    />
                                </div>
                                {/* Campo para o link ORCID do orientador */}
                                <div>
                                    <label htmlFor="advisor-link" className="block text-sm font-medium text-slate-200 mb-1">{t.home.suggestModal.linkLabel}</label>
                                    <input type="text" id="advisor-link" value={link} onChange={(e) => setLink(e.target.value)} placeholder={t.home.suggestModal.linkPlaceholder} required className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-yellow-500 focus:border-yellow-500" />
                                </div>

                                {submitError && <p className="text-sm text-red-400 text-center">{submitError}</p>}

                                <div className="flex justify-end gap-4 pt-4">
                                    <button type="button" onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                                        {t.profile.cancel}
                                    </button>
                                    <button type="submit" disabled={isSubmitting} className="flex items-center justify-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg transition-colors disabled:bg-slate-500 disabled:cursor-not-allowed">
                                        <PaperAirplaneIcon className="w-5 h-5" />
                                        <span>{t.home.suggestModal.submitButton}</span>
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            </div>
            <style>{`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
};


const HomePage: React.FC = () => {
    const t = useTranslations();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);

    const handleAdvisorSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search-results?q=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    const handleIndicateAdvisor = () => {
        setIsSuggestModalOpen(true);
    };

    return (
        <>
            {/* <Helmet>
                <title>MeOrientaRank: Encontre e Avalie Orientadores Acadêmicos</title>
            </Helmet> */}
            <div className="bg-brand-blue-dark">
                {/* Hero Section */}
                <div>
                    <div className="container mx-auto px-6 py-20 text-center text-white">
                        <h1 className="text-4xl md:text-6xl font-bold font-serif leading-tight">
                            {t.home.title} <span className="text-brand-yellow">{t.home.titleSpan}</span>
                        </h1>
                        <p className="mt-4 text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto">
                            {t.home.subtitle}
                        </p>
                    </div>
                </div>

                {/* Action Cards Section */}
                <div className="container mx-auto px-6 -mt-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto auto-rows-fr">
                        {/* Search Advisor Card */}
                        <div className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-slate-700 flex flex-col">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="bg-blue-500/20 p-3 rounded-full">
                                    <SearchIcon className="w-6 h-6 text-blue-400" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">{t.home.searchAdvisorTitle}</h2>
                                    <p className="text-sm text-slate-400">{t.home.searchAdvisorDescription}</p>
                                </div>
                            </div>
                            <form onSubmit={handleAdvisorSearch} className="mt-auto">
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder={t.home.searchAdvisorPlaceholder}
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 pr-12 text-white focus:ring-yellow-500 focus:border-yellow-500"
                                    />
                                    <button
                                        type="submit"
                                        aria-label={t.home.searchAdvisorButton}
                                        className="absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 hover:text-blue-400 transition-colors"
                                    >
                                        <SearchIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Indicate Advisor Card */}
                        <div className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-slate-700 flex flex-col">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="bg-yellow-500/20 p-3 rounded-full">
                                    <PaperAirplaneIcon className="w-6 h-6 text-yellow-400" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">{t.home.indicateAdvisorTitle}</h2>
                                    <p className="text-sm text-slate-400">{t.home.indicateAdvisorDescription}</p>
                                </div>
                            </div>
                            <div className="mt-auto">
                                <button
                                    onClick={handleIndicateAdvisor}
                                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg transition duration-300 shadow-lg flex items-center justify-center gap-2"
                                >
                                    <PaperAirplaneIcon className="w-5 h-5" />
                                    <span>{t.home.indicateAdvisorButton}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <TopRanked />
                <CommunityStories />
                <Testimonials />
            </div>
             {isSuggestModalOpen && <SuggestAdvisorModal onClose={() => setIsSuggestModalOpen(false)} />}
        </>
    );
};

export default HomePage;