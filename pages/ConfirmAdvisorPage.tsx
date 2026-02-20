
import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrcidData } from '../hooks/useOrcidData';
import { CheckCircleIcon, UserIcon, BuildingIcon, BookOpenIcon, ExternalLinkIcon } from '../components/icons/Icons';
import { useTranslations } from '../hooks/useTranslations';

const ConfirmAdvisorPage: React.FC = () => {
  const { orcid } = useParams<{ orcid: string }>();
  const navigate = useNavigate();
  const t = useTranslations();
  const { advisorSummary, loading, error } = useOrcidData(orcid || '');

  useEffect(() => {
    if (!loading && error && orcid) {
      navigate(`/manual-advisor/${orcid}`, { replace: true });
    }
  }, [loading, error, orcid, navigate]);

  const handleConfirm = () => {
    if (orcid) {
      navigate(`/advisor/${orcid}`);
    }
  };

  const handleGoBack = () => {
    navigate('/');
  };

  const renderContent = () => {
    if (loading || error) {
      return <div className="text-center text-slate-400">{t.confirmAdvisorPage.loading}</div>;
    }

    if (!advisorSummary) {
      if (orcid) {
        navigate(`/manual-advisor/${orcid}`, { replace: true });
      }
      return null;
    }

    return (
      <>
        <div className="bg-slate-800 rounded-xl shadow-lg p-6 w-full border border-slate-700">
          <div className="flex items-start gap-5">
            <div className="flex-shrink-0 bg-slate-700 rounded-full p-3">
              <UserIcon className="w-8 h-8 text-slate-400" />
            </div>
            <div className="flex-grow">
              <h3 className="text-2xl font-bold text-white">{advisorSummary.name}</h3>
              <div className="mt-3 space-y-2 text-slate-300">
                {advisorSummary.institution && (
                  <p className="flex items-center gap-2">
                    <BuildingIcon className="w-5 h-5 text-slate-400" />
                    <span>{t.translateData(advisorSummary.institution)}</span>
                  </p>
                )}
                {advisorSummary.area && (
                  <p className="flex items-center gap-2">
                    <BookOpenIcon className="w-5 h-5 text-slate-400" />
                    <span>{t.translateData(advisorSummary.area)}</span>
                  </p>
                )}
                <a
                  href={`https://orcid.org/${advisorSummary.orcid}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-blue-400 hover:text-blue-300 hover:underline transition-colors text-sm pt-1"
                  title={t.advisorPage.viewOrcidProfile}
                >
                  <ExternalLinkIcon className="w-4 h-4" />
                  {t.confirmAdvisorPage.viewOrcidProfile}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full">
          <button
            onClick={handleConfirm}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
          >
            <CheckCircleIcon className="w-5 h-5" />
            {t.confirmAdvisorPage.confirmButton}
          </button>
          <button
            onClick={handleGoBack}
            className="w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            {t.confirmAdvisorPage.rejectButton}
          </button>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-[calc(100vh-68px)] flex items-center justify-center p-4">
      <div className="max-w-xl w-full flex flex-col items-center">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-white">{t.confirmAdvisorPage.title}</h2>
          <p className="text-slate-400 mt-1">{t.confirmAdvisorPage.subtitle}</p>
        </div>
        {renderContent()}
      </div>
    </div>
  );
};

export default ConfirmAdvisorPage;