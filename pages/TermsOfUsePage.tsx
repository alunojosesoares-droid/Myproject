import React from 'react';
import { useNavigate } from 'react-router-dom';
import { XIcon } from '../components/icons/Icons';
import { useTranslations } from '../hooks/useTranslations';

const TermsOfUsePage: React.FC = () => {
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

        <h1 className="text-3xl font-bold text-white mb-2">{t.termsOfUsePage.title}</h1>
        <p className="text-sm text-slate-400 mb-8">{t.termsOfUsePage.lastUpdated}</p>

        <div className="prose prose-invert max-w-none text-slate-300">
          <p>{t.termsOfUsePage.intro}</p>

          <h2 className="text-xl font-bold text-white pt-4">{t.termsOfUsePage.section1Title}</h2>
          <p>{t.termsOfUsePage.section1Text}</p>

          <h2 className="text-xl font-bold text-white pt-4">{t.termsOfUsePage.section2Title}</h2>
          <ul>
            <li>{t.termsOfUsePage.section2Item1}</li>
            <li>{t.termsOfUsePage.section2Item2}</li>
            <li>{t.termsOfUsePage.section2Item3}</li>
          </ul>

          <h2 className="text-xl font-bold text-white pt-4">{t.termsOfUsePage.section3Title}</h2>
          <p>{t.termsOfUsePage.section3Intro}</p>
          <ul>
            <li>{t.termsOfUsePage.section3Item1}</li>
            <li>{t.termsOfUsePage.section3Item2}</li>
            <li>
              {t.termsOfUsePage.section3Item3}
                <ul className="list-disc pl-5">
                    <li>{t.termsOfUsePage.section3SubItem1}</li>
                    <li>{t.termsOfUsePage.section3SubItem2}</li>
                    <li>{t.termsOfUsePage.section3SubItem3}</li>
                    <li>{t.termsOfUsePage.section3SubItem4}</li>
                </ul>
            </li>
          </ul>

          <h2 className="text-xl font-bold text-white pt-4">{t.termsOfUsePage.section4Title}</h2>
          <p>{t.termsOfUsePage.section4Text}</p>

          <h2 className="text-xl font-bold text-white pt-4">{t.termsOfUsePage.section5Title}</h2>
          <ul>
            <li>{t.termsOfUsePage.section5Item1}</li>
            <li>{t.termsOfUsePage.section5Item2}</li>
          </ul>

          <h2 className="text-xl font-bold text-white pt-4">{t.termsOfUsePage.section6Title}</h2>
          <p>{t.termsOfUsePage.section6Text1}</p>
          <p className="font-bold uppercase">{t.termsOfUsePage.section6Text2}</p>
          
          <h2 className="text-xl font-bold text-white pt-4">{t.termsOfUsePage.section7Title}</h2>
          <p>{t.termsOfUsePage.section7Text}</p>

          <h2 className="text-xl font-bold text-white pt-4">{t.termsOfUsePage.section8Title}</h2>
          <p>
            {t.termsOfUsePage.section8Text} <a href={`mailto:${t.termsOfUsePage.contactEmail}`} className="text-brand-yellow hover:underline">{t.termsOfUsePage.contactEmail}</a>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsOfUsePage;