import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslations } from '../hooks/useTranslations';
import { XIcon, EnvelopeIcon, CheckCircleIcon, PaperAirplaneIcon } from './icons/Icons';

interface ContactModalProps {
  onClose: () => void;
}

const ContactModal: React.FC<ContactModalProps> = ({ onClose }) => {
    const { user } = useAuth();
    const t = useTranslations();
    
    const [email, setEmail] = useState(user?.email || '');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    useEffect(() => {
        if (user && !email) {
            setEmail(user.email);
        }
    }, [user, email]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const body = `
Mensagem:
${message}

---
Email do remetente: ${email}
        `;

        const mailtoLink = `mailto:contatomeorienta@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        
        window.location.href = mailtoLink;
        
        // A short delay allows the mail client to open before showing success.
        // We can't know if the user actually sent the email, so we assume success.
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSubmitted(true);
            setTimeout(() => {
                onClose();
            }, 2500);
        }, 500);
    };

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
            onClick={isSubmitted ? undefined : onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="relative bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-700 animate-fade-in-up flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                 {!isSubmitted && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                        aria-label="Fechar"
                    >
                        <XIcon className="w-6 h-6" />
                    </button>
                )}
                <div className="p-6 md:p-8">
                    {isSubmitted ? (
                        <div className="text-center py-8 flex flex-col items-center justify-center">
                            <CheckCircleIcon className="w-16 h-16 text-green-400 mb-4" />
                            <h2 className="text-2xl font-bold text-white font-serif">{t.contactModal.successTitle}</h2>
                            <p className="text-slate-400 mt-2">{t.contactModal.successBody}</p>
                        </div>
                    ) : (
                        <>
                            <div className="text-center mb-6">
                                <div className="inline-block bg-slate-700/50 p-3 rounded-full mb-4">
                                    <EnvelopeIcon className="h-8 w-8 text-brand-yellow" />
                                </div>
                                <h2 className="text-2xl font-bold text-white font-serif">{t.contactModal.title}</h2>
                                <p className="text-slate-400 mt-2">{t.contactModal.subtitle}</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label htmlFor="contact-email" className="block text-sm font-medium text-slate-200 mb-1">{t.contactModal.emailLabel}</label>
                                    <input type="email" id="contact-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.contactModal.emailPlaceholder} required readOnly={!!user} className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-yellow-500 focus:border-yellow-500 read-only:bg-slate-700 read-only:cursor-not-allowed" />
                                </div>
                                <div>
                                    <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-200 mb-1">{t.contactModal.subjectLabel}</label>
                                    <input type="text" id="contact-subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={t.contactModal.subjectPlaceholder} required className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-yellow-500 focus:border-yellow-500" />
                                </div>
                                <div>
                                    <label htmlFor="contact-message" className="block text-sm font-medium text-slate-200 mb-1">{t.contactModal.messageLabel}</label>
                                    <textarea id="contact-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={5} placeholder={t.contactModal.messagePlaceholder} required className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-yellow-500 focus:border-yellow-500" />
                                </div>
                                <div className="pt-2">
                                    <button type="submit" disabled={isSubmitting} className="w-full flex items-center justify-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg transition duration-300 shadow-lg disabled:bg-slate-500 disabled:cursor-not-allowed">
                                        <PaperAirplaneIcon className="w-5 h-5" />
                                        <span>{isSubmitting ? t.contactModal.sendingButton : t.contactModal.sendButton}</span>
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
                .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default ContactModal;