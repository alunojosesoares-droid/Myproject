import React from 'react';
import { useTranslations } from '../hooks/useTranslations';
import { LogoIcon, CheckCircleIcon, UserGroupIcon, LockClosedIcon, HeartIcon } from '../components/icons/Icons';
import { Link } from 'react-router-dom';

const AboutPage: React.FC = () => {
    const t = useTranslations();

    return (
        <div className="bg-gradient-to-br from-brand-blue-dark via-slate-900 to-slate-900 text-white">
            <div className="container mx-auto px-6 py-20 text-center">
                <div className="inline-block bg-slate-800/50 p-4 rounded-full mb-4 border border-slate-700">
                    <LogoIcon className="h-12 w-12 text-brand-yellow" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold font-serif leading-tight">
                    {t.aboutPage.heroTitle}
                </h1>
                <p className="mt-4 text-lg md:text-xl text-slate-300 max-w-3xl mx-auto">
                    {t.aboutPage.heroSubtitle}
                </p>
            </div>

            <div className="pb-24">
                <div className="container mx-auto px-6 max-w-4xl space-y-12">
                    
                    {/* O Problema */}
                    <div className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-slate-700 text-center">
                        <h2 className="text-3xl font-bold text-white mb-4">{t.aboutPage.problemTitle}</h2>
                        <p className="text-slate-300 leading-relaxed max-w-3xl mx-auto">
                           {t.aboutPage.problemText}
                        </p>
                    </div>

                    {/* Nossa Solução */}
                    <div className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-slate-700 text-center">
                        <h2 className="text-3xl font-bold text-white mb-4">{t.aboutPage.solutionTitle}</h2>
                        <p className="text-slate-300 leading-relaxed max-w-3xl mx-auto">
                            {t.aboutPage.solutionText}
                        </p>
                    </div>

                    {/* Como Funciona */}
                    <div className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-slate-700">
                        <h2 className="text-3xl font-bold text-white mb-6 text-center">{t.aboutPage.howItWorksTitle}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                            <div>
                                <h3 className="font-semibold text-lg text-yellow-400 mb-2">{t.aboutPage.step1Title}</h3>
                                <p className="text-slate-400">{t.aboutPage.step1Text}</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg text-yellow-400 mb-2">{t.aboutPage.step2Title}</h3>
                                <p className="text-slate-400">{t.aboutPage.step2Text}</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg text-yellow-400 mb-2">{t.aboutPage.step3Title}</h3>
                                <p className="text-slate-400">{t.aboutPage.step3Text}</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg text-yellow-400 mb-2">{t.aboutPage.step4Title}</h3>
                                <p className="text-slate-400">{t.aboutPage.step4Text}</p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Nossos Valores */}
                    <div className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-slate-700">
                        <h2 className="text-3xl font-bold text-white mb-6 text-center">{t.aboutPage.valuesTitle}</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            <ValueCard icon={<UserGroupIcon className="w-8 h-8"/>} title={t.aboutPage.valueCommunity} />
                            <ValueCard icon={<CheckCircleIcon className="w-8 h-8"/>} title={t.aboutPage.valueTransparency} />
                            <ValueCard icon={<HeartIcon className="w-8 h-8"/>} title={t.aboutPage.valueRespect} />
                            <ValueCard icon={<LockClosedIcon className="w-8 h-8"/>} title={t.aboutPage.valueIntegrity} />
                        </div>
                    </div>

                     <div className="text-center pt-8">
                        <h2 className="text-3xl font-bold text-white">{t.aboutPage.joinTitle}</h2>
                        <p className="text-slate-400 mt-2 mb-6 whitespace-pre-line">{t.aboutPage.joinText}</p>
                        <Link to="/register" className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition-transform transform hover:scale-105">
                            {t.aboutPage.joinButton}
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
};

const ValueCard: React.FC<{icon: React.ReactNode, title: string}> = ({ icon, title }) => (
    <div className="text-center">
        <div className="mx-auto bg-slate-700 text-yellow-400 rounded-full h-16 w-16 flex items-center justify-center">
            {icon}
        </div>
        <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
    </div>
)

export default AboutPage;