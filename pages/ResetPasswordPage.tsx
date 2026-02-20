import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useTranslations } from '../hooks/useTranslations';
import { useAuth } from '../contexts/AuthContext';
import { GraduationCapIcon, LockClosedIcon } from '../components/icons/Icons';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { IS_PREVIEW_MODE } from '../config';

const ResetPasswordPage: React.FC = () => {
    const t = useTranslations();
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // This effect runs after AuthContext has processed the URL fragment
        // and potentially established a user session for password recovery.
        if (!authLoading && !user) {
            setError(t.resetPassword.errorMessage);
        }
    }, [user, authLoading, t]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setError('');

        if (password.length < 6 || !/[A-Z]/.test(password) || !/\d/.test(password)) { 
            setError(t.register.error.passwordRequirements); 
            setLoading(false);
            return; 
        }
        if (password !== confirmPassword) {
            setError(t.register.error.passwordsDoNotMatch);
            setLoading(false);
            return;
        }

        if (!user) {
             setError(t.resetPassword.errorMessage);
             setLoading(false);
             return;
        }

        if (IS_PREVIEW_MODE) {
            setMessage(t.resetPassword.successMessage);
            setLoading(false);
            setTimeout(() => navigate('/login'), 2500);
            return;
        }

        if (supabase) {
            const { error } = await supabase.auth.updateUser({ password });

            if (error) {
                setError(error.message || t.resetPassword.errorMessage);
            } else {
                setMessage(t.resetPassword.successMessage);
                setTimeout(() => {
                    supabase.auth.signOut();
                    navigate('/login');
                }, 2500);
            }
        }
        setLoading(false);
    };

    if (authLoading) {
        return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Verificando autenticação...</div>;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-brand-blue-dark via-slate-900 to-slate-900 text-white flex items-center justify-center p-4">
            <div className="relative max-w-md w-full bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-lg p-8 space-y-6 border border-slate-700">
                <div className="absolute top-4 right-6">
                    <LanguageSwitcher />
                </div>
                <div className="text-center pt-8">
                    <div className="inline-block bg-slate-700/50 p-4 rounded-full mb-4">
                        <GraduationCapIcon className="h-10 w-10 text-brand-yellow" />
                    </div>
                    <h2 className="text-3xl font-bold text-white font-serif">{t.resetPassword.title}</h2>
                    <p className="text-slate-300 mt-2">{t.resetPassword.subtitle}</p>
                </div>

                {message ? (
                    <p className="text-lg text-green-400 text-center py-8">{message}</p>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="password" className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                                <LockClosedIcon className="w-4 h-4" />
                                {t.register.passwordLabel}
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={t.register.passwordPlaceholder}
                                required
                                className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                            <p className="text-xs text-blue-400 mt-2">{t.register.passwordRequirement}</p>
                        </div>
                        <div>
                            <label htmlFor="confirm-password"className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                                <LockClosedIcon className="w-4 h-4" />
                                {t.register.confirmPasswordLabel}
                            </label>
                            <input id="confirm-password" name="confirm-password" type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder={t.register.passwordPlaceholder} className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                        </div>

                        {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                        <div>
                            <button type="submit" disabled={loading} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors disabled:bg-slate-500">
                                {loading ? t.resetPassword.savingButton : t.resetPassword.submitButton}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ResetPasswordPage;