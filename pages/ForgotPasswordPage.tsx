import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useTranslations } from '../hooks/useTranslations';
import { GraduationCapIcon, EnvelopeIcon, ArrowLeftIcon } from '../components/icons/Icons';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { IS_PREVIEW_MODE } from '../config';

const ForgotPasswordPage: React.FC = () => {
    const t = useTranslations();
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setError('');
        
        if (IS_PREVIEW_MODE) {
            setMessage(t.forgotPassword.emailSentMessage);
            setLoading(false);
            return;
        }

        if (supabase) {
            // Ensure the redirectTo URL is correctly formatted for HashRouter
            const redirectTo = `${window.location.origin}${window.location.pathname}#/reset-password`;

            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: redirectTo,
            });

            if (error) {
                // Don't expose detailed errors to the user for security.
                // Always show a generic message.
                setMessage(t.forgotPassword.emailSentMessage);
            } else {
                setMessage(t.forgotPassword.emailSentMessage);
            }
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-brand-blue-dark via-slate-900 to-slate-900 text-white flex items-center justify-center p-4">
            <div className="relative max-w-md w-full bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-lg p-8 space-y-6 border border-slate-700">
                <Link to="/login" className="absolute top-6 left-6 text-slate-400 hover:text-white transition-colors" aria-label={t.login.backToHomeAria}>
                    <ArrowLeftIcon className="w-6 h-6" />
                </Link>
                <div className="absolute top-4 right-6">
                    <LanguageSwitcher />
                </div>
                <div className="text-center pt-8">
                    <div className="inline-block bg-slate-700/50 p-4 rounded-full mb-4">
                        <GraduationCapIcon className="h-10 w-10 text-brand-yellow" />
                    </div>
                    <h2 className="text-3xl font-bold text-white font-serif">{t.forgotPassword.title}</h2>
                    <p className="text-slate-300 mt-2">{t.forgotPassword.subtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="email" className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <EnvelopeIcon className="w-4 h-4" />
                            {t.login.emailLabel}
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t.login.emailPlaceholder}
                            required
                            className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                    </div>

                    {message && <p className="text-sm text-green-400 text-center">{message}</p>}
                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                    <div>
                        <button type="submit" disabled={loading} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors disabled:bg-slate-500">
                            {loading ? t.forgotPassword.sendingButton : t.forgotPassword.submitButton}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
