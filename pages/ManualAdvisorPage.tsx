
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { registerNewAdvisor } from '../hooks/useAdvisorData';
import { useTranslations } from '../hooks/useTranslations';
import { WarningIcon } from '../components/icons/Icons';

const ManualAdvisorPage: React.FC = () => {
  const { orcid } = useParams<{ orcid: string }>();
  const navigate = useNavigate();
  const t = useTranslations();

  const [manualName, setManualName] = useState('');
  const [manualInstitution, setManualInstitution] = useState('');
  const [manualArea, setManualArea] = useState('');

  const handleManualRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim()) {
      alert(t.confirmAdvisorPage.manualRegister.nameRequiredError);
      return;
    }
    if (orcid) {
      registerNewAdvisor({
        orcid: orcid,
        name: manualName.trim(),
        institution: manualInstitution.trim(),
        area: manualArea.trim(),
      });
      navigate(`/advisor/${orcid}`);
    }
  };

  return (
    <div className="min-h-[calc(100vh-68px)] flex items-center justify-center p-4">
      <div className="max-w-xl w-full">
        <div className="bg-red-900/20 border border-red-500/30 text-red-400 p-4 rounded-lg text-center mb-8">
            <div className="flex items-center justify-center gap-2">
                <WarningIcon className="w-5 h-5"/>
                <h4 className="font-bold">{t.confirmAdvisorPage.errorTitle}</h4>
            </div>
            <p className="text-sm mt-1">{t.confirmAdvisorPage.notFound}</p>
        </div>

        <div className="bg-slate-800 rounded-xl shadow-lg p-6 w-full border border-slate-700">
            <h3 className="text-xl font-bold text-white text-center">{t.confirmAdvisorPage.manualRegister.title}</h3>
            <p className="text-slate-400 text-center text-sm mb-6">{t.confirmAdvisorPage.manualRegister.subtitle}</p>
            
            <form onSubmit={handleManualRegister} className="space-y-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">{t.confirmAdvisorPage.manualRegister.nameLabel}*</label>
                    <input id="name" type="text" value={manualName} onChange={e => setManualName(e.target.value)} placeholder={t.confirmAdvisorPage.manualRegister.namePlaceholder} required className="w-full bg-slate-900 border-slate-600 rounded-md p-2 text-white focus:ring-yellow-500 focus:border-yellow-500" />
                </div>
                <div>
                    <label htmlFor="institution" className="block text-sm font-medium text-slate-300 mb-1">{t.confirmAdvisorPage.manualRegister.institutionLabel}</label>
                    <input id="institution" type="text" value={manualInstitution} onChange={e => setManualInstitution(e.target.value)} placeholder={t.confirmAdvisorPage.manualRegister.institutionPlaceholder} className="w-full bg-slate-900 border-slate-600 rounded-md p-2 text-white focus:ring-yellow-500 focus:border-yellow-500" />
                </div>
                 <div>
                    <label htmlFor="area" className="block text-sm font-medium text-slate-300 mb-1">{t.confirmAdvisorPage.manualRegister.areaLabel}</label>
                    <input id="area" type="text" value={manualArea} onChange={e => setManualArea(e.target.value)} placeholder={t.confirmAdvisorPage.manualRegister.areaPlaceholder} className="w-full bg-slate-900 border-slate-600 rounded-md p-2 text-white focus:ring-yellow-500 focus:border-yellow-500" />
                </div>
                <div className="pt-2 flex flex-col sm:flex-row gap-4">
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                    >
                        {t.profile.cancel}
                    </button>
                    <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg transition duration-300 shadow-lg">
                        {t.confirmAdvisorPage.manualRegister.submitButton}
                    </button>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
};

export default ManualAdvisorPage;