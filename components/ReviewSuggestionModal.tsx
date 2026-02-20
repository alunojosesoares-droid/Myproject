import React, { useState, useEffect } from 'react';
import { useOrcidData } from '../hooks/useOrcidData';
import { useTranslations } from '../hooks/useTranslations';
import { XIcon, CheckCircleIcon, UserIcon, BuildingIcon, BookOpenIcon, ExternalLinkIcon, EnvelopeIcon } from '../components/icons/Icons'; // Adicionado EnvelopeIcon

interface ReviewSuggestionModalProps {
  suggestion: any; // A sugestão vinda do banco de dados/mock
  onClose: () => void;
  onApprove: (approvedData: { name: string, institution: string, area: string, orcid: string }) => void;
}

const ReviewSuggestionModal: React.FC<ReviewSuggestionModalProps> = ({ suggestion, onClose, onApprove }) => {
    const t = useTranslations();
    const { advisorSummary: orcidData, loading: orcidLoading, error: orcidError } = useOrcidData(suggestion.orcid);

    // Campos editáveis para o admin
    const [name, setName] = useState(suggestion.name || ''); // Pode ser vazio se o usuário só forneceu ORCID
    const [institution, setInstitution] = useState(suggestion.institution || '');
    const [area, setArea] = useState(suggestion.area || '');

    useEffect(() => {
        // Quando os dados do ORCID são carregados, pré-preencher os campos editáveis
        if (orcidData) {
            if (orcidData.name) setName(orcidData.name);
            if (orcidData.institution) setInstitution(orcidData.institution);
            if (orcidData.area) setArea(orcidData.area);
        }
    }, [orcidData]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onApprove({ name, institution, area, orcid: suggestion.orcid });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div 
                className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-700 animate-fade-in-up flex flex-col"
                style={{ maxHeight: '90vh' }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-white">{t.admin.suggestions.reviewTitle}</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white"><XIcon className="w-6 h-6" /></button>
                </div>

                <form onSubmit={handleSubmit} className="flex-grow flex flex-col overflow-hidden">
                    <div className="p-6 space-y-6 overflow-y-auto">
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* User Suggested Data (agora mais limitado) */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-300 mb-2 border-b border-slate-600 pb-1">{t.admin.suggestions.suggestedData}</h3>
                                <div className="space-y-2 text-sm bg-slate-900/50 p-4 rounded-md">
                                    <p className="flex items-center gap-2">
                                        <strong className="text-slate-400">{t.contactModal.emailLabel}:</strong> 
                                        <EnvelopeIcon className="w-4 h-4 text-slate-400" /> 
                                        <span className="truncate">{suggestion.suggestor_email}</span>
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <strong className="text-slate-400">ORCID:</strong> 
                                        <a href={`https://orcid.org/${suggestion.orcid}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline truncate flex items-center gap-1">
                                            {suggestion.orcid} <ExternalLinkIcon className="w-4 h-4" />
                                        </a>
                                    </p>
                                    {/* Estes campos estarão vazios se o usuário só enviou ORCID */}
                                    <p><strong className="text-slate-400">{t.profile.fullName}:</strong> {suggestion.name || 'N/A'}</p>
                                    <p><strong className="text-slate-400">{t.profile.institution}:</strong> {suggestion.institution || 'N/A'}</p>
                                    <p><strong className="text-slate-400">{t.confirmAdvisorPage.manualRegister.areaLabel}:</strong> {suggestion.area || 'N/A'}</p>
                                </div>
                            </div>
                            {/* ORCID Fetched Data */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-300 mb-2 border-b border-slate-600 pb-1">{t.admin.suggestions.orcidData}</h3>
                                {orcidLoading ? (
                                    <p className="text-slate-400 text-sm flex items-center gap-2"><svg className="animate-spin h-4 w-4 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>{t.confirmAdvisorPage.loading}</p>
                                ) : orcidError ? (
                                    <p className="text-red-400 text-sm flex items-center gap-2"><XIcon className="w-4 h-4" />{orcidError}</p>
                                ) : orcidData ? (
                                    <div className="space-y-2 text-sm bg-slate-900/50 p-4 rounded-md">
                                        <p><strong className="text-slate-400">{t.profile.fullName}:</strong> {orcidData.name}</p>
                                        <p><strong className="text-slate-400">{t.profile.institution}:</strong> {orcidData.institution}</p>
                                        <p><strong className="text-slate-400">{t.confirmAdvisorPage.manualRegister.areaLabel}:</strong> {orcidData.area || 'N/A'}</p>
                                    </div>
                                ) : <p className="text-slate-400 text-sm">Nenhum dado ORCID encontrado ou erro na busca.</p>}
                            </div>
                        </div>

                        {/* Campos editáveis para o admin */}
                        <div className="border-t border-slate-700 pt-6 space-y-4">
                             <div>
                                <label htmlFor="name" className="block text-sm font-medium text-slate-200 mb-1">{t.confirmAdvisorPage.manualRegister.nameLabel}*</label>
                                <input id="name" type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full bg-slate-900 border-slate-600 rounded-md p-2 text-white focus:ring-yellow-500 focus:border-yellow-500" />
                            </div>
                            <div>
                                <label htmlFor="institution" className="block text-sm font-medium text-slate-200 mb-1">{t.confirmAdvisorPage.manualRegister.institutionLabel}</label>
                                <input id="institution" type="text" value={institution} onChange={e => setInstitution(e.target.value)} className="w-full bg-slate-900 border-slate-600 rounded-md p-2 text-white focus:ring-yellow-500 focus:border-yellow-500" />
                            </div>
                             <div>
                                <label htmlFor="area" className="block text-sm font-medium text-slate-200 mb-1">{t.confirmAdvisorPage.manualRegister.areaLabel}</label>
                                <input id="area" type="text" value={area} onChange={e => setArea(e.target.value)} className="w-full bg-slate-900 border-slate-600 rounded-md p-2 text-white focus:ring-yellow-500 focus:border-yellow-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-200 mb-1">ORCID</label>
                                <div className="w-full bg-slate-700 border-slate-600 rounded-md p-2 text-slate-400 flex items-center justify-between">
                                    <span>{suggestion.orcid}</span>
                                    <a href={`https://orcid.org/${suggestion.orcid}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline"><ExternalLinkIcon className="w-4 h-4" /></a>
                                </div>
                            </div>
                        </div>

                    </div>
                    <div className="flex justify-end gap-4 p-6 border-t border-slate-700 flex-shrink-0">
                        <button type="button" onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg">{t.profile.cancel}</button>
                        <button type="submit" className="flex items-center gap-2 bg-blue-700/90 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg">
                            <CheckCircleIcon className="w-5 h-5" />
                            <span>{t.admin.suggestions.approveAndCreate}</span>
                        </button>
                    </div>
                </form>
            </div>
            <style>{`.animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; } @keyframes fade-in-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </div>
    );
};

export default ReviewSuggestionModal;