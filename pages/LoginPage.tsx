
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { GraduationCapIcon, EnvelopeIcon, LockClosedIcon, WarningIcon, EyeIcon, EyeSlashIcon, ArrowLeftIcon } from '../components/icons/Icons';
import { useTranslations } from '../hooks/useTranslations';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useAuth } from '../contexts/AuthContext';

const LoginPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const location = useLocation();
    const t = useTranslations();
    const auth = useAuth();

    const from = location.state?.from?.pathname || '/';

    useEffect(() => {
        // Se o usuário já está logado (e a autenticação não está no carregamento inicial),
        // redireciona para fora da página de login.
        if (!auth.loading && auth.user) {
            navigate(from, { replace: true });
        }
    }, [auth.user, auth.loading, navigate, from]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            // Apenas executa o login. O useEffect acima cuidará da navegação
            // quando o estado auth.user for atualizado.
            await auth.login(email, password);
        } catch (err) {
            setError(t.login.invalidCredentialsError);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-brand-blue-dark via-slate-900 to-slate-900 text-white flex items-center justify-center p-4">
            <div className="relative max-w-md w-full bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-lg p-8 space-y-6 border border-slate-700">
                <Link to="/" className="absolute top-6 left-6 text-slate-400 hover:text-white transition-colors" aria-label={t.login.backToHomeAria}>
                    <ArrowLeftIcon className="w-6 h-6" />
                </Link>
                <div className="absolute top-4 right-6">
                    <LanguageSwitcher />
                </div>

                <div className="text-center pt-8">
                    <div className="inline-block bg-slate-700/50 p-4 rounded-full mb-4">
                        <GraduationCapIcon className="h-10 w-10 text-brand-yellow" />
                    </div>
                    <h2 className="text-3xl font-bold text-white font-serif">{t.login.title}</h2>
                    <p className="text-slate-300 mt-2">{t.login.subtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="email" className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <EnvelopeIcon className="w-4 h-4" />
                            {t.login.emailLabel}
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t.login.emailPlaceholder}
                            className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="password"className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <LockClosedIcon className="w-4 h-4" />
                            {t.login.passwordLabel}
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={t.login.passwordPlaceholder}
                                className="w-full px-4 py-2 pr-10 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 text-slate-400 hover:text-white"
                                aria-label={showPassword ? t.login.hidePasswordAria : t.login.showPasswordAria}
                            >
                                {showPassword ? (
                                    <EyeSlashIcon className="h-5 w-5" />
                                ) : (
                                    <EyeIcon className="h-5 w-5" />
                                )}
                            </button>
                        </div>
                    </div>
                    
                    <div className="text-right text-sm -mt-4">
                        <Link to="/forgot-password" className="font-medium text-brand-yellow hover:text-yellow-400">
                            {t.login.forgotPassword}
                        </Link>
                    </div>

                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                    <div>
                        <button
                            type="submit"
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors"
                        >
                            {t.login.submitButton}
                        </button>
                    </div>
                </form>

                <div className="text-center">
                    <p className="text-sm text-slate-400">
                        {t.login.noAccountPrompt}{' '}
                        <Link to="/register" className="font-medium text-brand-yellow hover:text-yellow-400">
                            {t.login.registerLink}
                        </Link>
                    </p>
                </div>

                <div className="bg-slate-700/50 p-4 rounded-lg">
                    <div className="flex items-start">
                        <div className="flex-shrink-0 pt-0.5">
                            <WarningIcon className="h-5 w-5 text-yellow-500" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-slate-300">
                                {t.login.institutionalEmailWarning}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;