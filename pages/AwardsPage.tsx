import React from 'react';
import { useTranslations } from '../hooks/useTranslations';
import { TrophyIcon, StarIcon, BuildingIcon, CheckCircleIcon, UserGroupIcon } from '../components/icons/Icons';
import { Link } from 'react-router-dom';

const AwardsPage: React.FC = () => {
    const t = useTranslations();
    const awardYear = 2026;
    const isInstitutionAnnounced = false; // Controla se a instituição já foi anunciada

    return (
        <div className="bg-gradient-to-br from-brand-blue-dark via-slate-900 to-slate-900 text-white">
            <div className="container mx-auto px-6 py-20 text-center">
                <div className="inline-block bg-slate-800/50 p-4 rounded-full mb-4 border border-slate-700">
                    <TrophyIcon className="h-12 w-12 text-brand-yellow" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold font-serif leading-tight">
                    {t.awardsPage.heroTitle}
                </h1>
                <p className="mt-4 text-lg md:text-xl text-slate-300 max-w-3xl mx-auto">
                    {t.awardsPage.heroSubtitle}
                </p>
            </div>

            <div className="pb-24">
                <div className="container mx-auto px-6 max-w-4xl space-y-12">
                    
                    <Section title={t.awardsPage.howItWorks.title}>
                        <Step number="1" text={t.awardsPage.howItWorks.step1} />
                        <Step number="2" text={t.awardsPage.howItWorks.step2} />
                        <Step number="3" text={t.awardsPage.howItWorks.step3} />
                    </Section>

                    <div className="bg-brand-blue-dark/50 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-brand-yellow/50 text-center">
                        <h2 className="text-3xl font-bold text-white mb-4">
                            {t.awardsPage.institutionOfTheYear.title.replace('{year}', awardYear.toString())}
                        </h2>
                        {isInstitutionAnnounced ? (
                            <>
                                <div className="flex justify-center items-center gap-4 my-6">
                                    <BuildingIcon className="w-10 h-10 text-slate-300" />
                                    <p className="text-2xl font-semibold text-brand-yellow">
                                        {t.translateData(t.awardsPage.institutionOfTheYear.institutionName)}
                                    </p>
                                </div>
                                <p className="text-slate-300 leading-relaxed max-w-3xl mx-auto mb-6">
                                   {t.awardsPage.institutionOfTheYear.callToAction}
                                </p>
                                <Link to="/" className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition-transform transform hover:scale-105">
                                   {t.awardsPage.institutionOfTheYear.button}
                                </Link>
                            </>
                        ) : (
                             <div className="flex justify-center items-center my-6 py-8">
                                <p className="text-xl font-semibold text-brand-yellow uppercase tracking-wider">
                                    {t.awardsPage.institutionOfTheYear.announcement}
                                </p>
                            </div>
                        )}
                    </div>

                    <Section title={t.awardsPage.whyParticipate.title}>
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <Benefit icon={<UserGroupIcon className="w-8 h-8" />} title={t.awardsPage.whyParticipate.benefit1Title} text={t.awardsPage.whyParticipate.benefit1Text} />
                            <Benefit icon={<TrophyIcon className="w-8 h-8" />} title={t.awardsPage.whyParticipate.benefit2Title} text={t.awardsPage.whyParticipate.benefit2Text} />
                            <Benefit icon={<StarIcon className="w-8 h-8" filled />} title={t.awardsPage.whyParticipate.benefit3Title} text={t.awardsPage.whyParticipate.benefit3Text} />
                        </div>
                    </Section>

                </div>
            </div>
        </div>
    );
};

const Section: React.FC<{title: string, children: React.ReactNode}> = ({ title, children }) => (
    <div className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-slate-700">
        <h2 className="text-3xl font-bold text-white mb-6 text-center">{title}</h2>
        {children}
    </div>
);

const Step: React.FC<{number: string, text: string}> = ({ number, text }) => (
    <div className="flex items-start gap-4 mb-4 last:mb-0">
        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-slate-700 text-yellow-400 rounded-full font-bold text-lg">
            {number}
        </div>
        <p className="text-slate-300 leading-relaxed pt-1">{text}</p>
    </div>
);

const Benefit: React.FC<{icon: React.ReactNode, title: string, text: string}> = ({ icon, title, text }) => (
    <div className="text-center">
        <div className="mx-auto bg-slate-700 text-yellow-400 rounded-full h-16 w-16 flex items-center justify-center">
            {icon}
        </div>
        <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
        <p className="mt-1 text-sm text-slate-400">{text}</p>
    </div>
);


export default AwardsPage;