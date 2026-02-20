
import React, { useState, useRef, useEffect } from 'react';
import { useTranslations } from '../hooks/useTranslations';
import { ShareIcon, XLogoIcon, FacebookIcon, WhatsAppIcon, LinkedInIcon } from './icons/Icons';

interface ShareComponentProps {
    title: string;
    text: string;
}

const ShareComponent: React.FC<ShareComponentProps> = ({ title, text }) => {
    const t = useTranslations();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const url = window.location.href;

    const handleShareClick = async () => {
        const shareData = {
            title: title,
            text: text,
            url: url,
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (error) {
                console.error('Error sharing:', error);
            }
        } else {
            setIsMenuOpen(prev => !prev);
        }
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };

        if (isMenuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        } else {
            document.removeEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isMenuOpen]);

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={handleShareClick}
                title={t.share.shareTitle}
                className="bg-slate-700 hover:bg-slate-600 p-2 rounded-full transition-colors"
            >
                <ShareIcon className="w-5 h-5 text-white" />
            </button>

            {isMenuOpen && (
                <div 
                    className="absolute right-0 top-10 mt-2 w-52 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-20"
                >
                    <div className="p-2 space-y-1">
                        <ShareLink href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} icon={<XLogoIcon className="w-4 h-4" />} text={t.share.shareOnX} />
                        <ShareLink href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} icon={<FacebookIcon className="w-4 h-4" />} text={t.share.shareOnFacebook} />
                        <ShareLink href={`https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`} icon={<WhatsAppIcon className="w-4 h-4" />} text={t.share.shareOnWhatsApp} />
                        <ShareLink href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}&summary=${encodeURIComponent(text)}`} icon={<LinkedInIcon className="w-4 h-4" />} text={t.share.shareOnLinkedIn} />
                    </div>
                </div>
            )}
        </div>
    );
};

const ShareLink = ({ href, icon, text }: { href: string; icon: React.ReactNode; text: string }) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-slate-700 rounded-md"
    >
        {icon}
        <span>{text}</span>
    </a>
);

export default ShareComponent;