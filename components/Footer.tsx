import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslations } from '../hooks/useTranslations';
import { XLogoIcon, FacebookIcon, WhatsAppIcon, LinkedInIcon } from './icons/Icons';
import ContactModal from './ContactModal'; // Import the new modal component

const Footer: React.FC = () => {
    const t = useTranslations();
    const currentYear = new Date().getFullYear();
    const [siteUrl, setSiteUrl] = useState('');
    const [isContactModalOpen, setIsContactModalOpen] = useState(false);

    useEffect(() => {
      if (typeof window !== "undefined") {
        setSiteUrl(window.location.origin);
      }
    }, []);

    const shareText = "Encontrei uma plataforma incrível para avaliar orientadores acadêmicos! Confira o MeOrienta e ajude a promover a transparência na academia.";
    const shareTitle = "MeOrienta: Avalie seu Orientador Acadêmico";

    return (
        <>
            <footer className="bg-slate-900 border-t border-slate-700 mt-auto">
                <div className="container mx-auto px-6 py-8">
                    <div className="text-center mb-8">
                        <h3 className="text-lg font-semibold text-white">{t.share.shareSiteTitle}</h3>
                        <p className="text-slate-400 text-sm mt-1">{t.share.shareSiteSubtitle}</p>
                        <div className="flex justify-center items-center gap-5 mt-4">
                            <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(siteUrl)}&text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer" title={t.share.shareOnX} className="text-slate-400 hover:text-white transition-colors">
                                <XLogoIcon className="w-6 h-6" />
                            </a>
                            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(siteUrl)}`} target="_blank" rel="noopener noreferrer" title={t.share.shareOnFacebook} className="text-slate-400 hover:text-white transition-colors">
                                <FacebookIcon className="w-6 h-6" />
                            </a>
                            <a href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + siteUrl)}`} target="_blank" rel="noopener noreferrer" title={t.share.shareOnWhatsApp} className="text-slate-400 hover:text-white transition-colors">
                                <WhatsAppIcon className="w-6 h-6" />
                            </a>
                            <a href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(siteUrl)}&title=${encodeURIComponent(shareTitle)}&summary=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer" title={t.share.shareOnLinkedIn} className="text-slate-400 hover:text-white transition-colors">
                                <LinkedInIcon className="w-6 h-6" />
                            </a>
                        </div>
                    </div>
                    <div className="text-center text-slate-400 text-sm border-t border-slate-800 pt-6">
                        <p>{t.footer.copyright.replace('{year}', currentYear.toString())}</p>
                        <div className="mt-2 space-x-4">
                            <Link to="/privacy-policy" className="hover:text-white transition-colors">{t.footer.privacyPolicy}</Link>
                            <Link to="/terms-of-use" className="hover:text-white transition-colors">{t.footer.termsOfUse}</Link>
                            <button onClick={() => setIsContactModalOpen(true)} className="hover:text-white transition-colors">{t.footer.contact}</button>
                        </div>
                    </div>
                </div>
            </footer>
            {isContactModalOpen && <ContactModal onClose={() => setIsContactModalOpen(false)} />}
        </>
    );
};

export default Footer;