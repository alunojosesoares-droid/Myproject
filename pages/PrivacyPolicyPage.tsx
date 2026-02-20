import React from 'react';
import { useNavigate } from 'react-router-dom';
import { XIcon } from '../components/icons/Icons';
import { useTranslations } from '../hooks/useTranslations';

const PrivacyPolicyPage: React.FC = () => {
  const navigate = useNavigate();
  const t = useTranslations();

  return (
    <div className="container mx-auto p-4 md:p-8 text-slate-300">
      <div className="relative bg-slate-800 rounded-2xl shadow-lg border border-slate-700 p-6 md:p-8">
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          aria-label="Fechar"
        >
          <XIcon className="w-6 h-6" />
        </button>

        <h1 className="text-3xl font-bold text-white mb-2">{t.privacyPolicyPage.title}</h1>
        <p className="text-sm text-slate-400 mb-8">{t.privacyPolicyPage.lastUpdated}</p>

        <div className="prose prose-invert max-w-none text-slate-300">
          <p>{t.privacyPolicyPage.intro}</p>

          <h2 className="text-xl font-bold text-white pt-4">{t.privacyPolicyPage.section1Title}</h2>
          <p>{t.privacyPolicyPage.section1Intro}</p>
          <ul>
            <li>
              <strong>{t.privacyPolicyPage.section1ListTitle1}</strong>
              <ul className="list-disc pl-5">
                <li>{t.privacyPolicyPage.section1Item1}</li>
                <li>{t.privacyPolicyPage.section1Item2}</li>
                <li>{t.privacyPolicyPage.section1Item3}</li>
              </ul>
            </li>
            <li>
              <strong>{t.privacyPolicyPage.section1ListTitle2}</strong>
              <ul className="list-disc pl-5">
                <li>{t.privacyPolicyPage.section1Item4}</li>
              </ul>
            </li>
          </ul>

          <h2 className="text-xl font-bold text-white pt-4">{t.privacyPolicyPage.section2Title}</h2>
          <p>{t.privacyPolicyPage.section2Intro}</p>
          <ul>
            <li>{t.privacyPolicyPage.section2Item1}</li>
            <li>{t.privacyPolicyPage.section2Item2}</li>
            <li>{t.privacyPolicyPage.section2Item3}</li>
            <li>{t.privacyPolicyPage.section2Item4}</li>
          </ul>

          <h2 className="text-xl font-bold text-white pt-4">{t.privacyPolicyPage.section3Title}</h2>
          <p>{t.privacyPolicyPage.section3Intro}</p>
          <ul>
            <li>{t.privacyPolicyPage.section3Item1}</li>
            <li>{t.privacyPolicyPage.section3Item2}</li>
            <li>{t.privacyPolicyPage.section3Item3}</li>
          </ul>
          
          <h2 className="text-xl font-bold text-white pt-4">{t.privacyPolicyPage.section4Title}</h2>
          <p>{t.privacyPolicyPage.section4Intro}</p>
          <ul>
            <li>{t.privacyPolicyPage.section4Item1}</li>
            <li>{t.privacyPolicyPage.section4Item2}</li>
            <li>{t.privacyPolicyPage.section4Item3}</li>
          </ul>

          <h2 className="text-xl font-bold text-white pt-4">{t.privacyPolicyPage.section5Title}</h2>
          <p>{t.privacyPolicyPage.section5Text}</p>

          <h2 className="text-xl font-bold text-white pt-4">{t.privacyPolicyPage.section6Title}</h2>
          <p>{t.privacyPolicyPage.section6Text}</p>

          <h2 className="text-xl font-bold text-white pt-4">{t.privacyPolicyPage.section7Title}</h2>
          <p>{t.privacyPolicyPage.section7Text}</p>

          <h2 className="text-xl font-bold text-white pt-4">{t.privacyPolicyPage.section8Title}</h2>
          <p>
            {t.privacyPolicyPage.section8Text} <a href={`mailto:${t.privacyPolicyPage.contactEmail}`} className="text-brand-yellow hover:underline">{t.privacyPolicyPage.contactEmail}</a>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;