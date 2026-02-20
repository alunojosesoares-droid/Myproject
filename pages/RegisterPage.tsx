import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCapIcon, EnvelopeIcon, LockClosedIcon, WarningIcon, ArrowLeftIcon, UserIcon, BuildingIcon } from '../components/icons/Icons';
import { useTranslations } from '../hooks/useTranslations';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';
import { getMockUsers, addMockUser } from '../data/users';

const institutionalDomains = [
    // Sudeste
    'usp.br', 'unicamp.br', 'unesp.br', 'ufrj.br', 'uerj.br', 'uff.br', 'ufmg.br', 
    'ufes.br', 'ufscar.br', 'unifesp.br', 'puc-rio.br', 'pucsp.br', 'puc-mg.br', 
    'fgv.br', 'mackenzie.br', 'ita.br', 'ime.eb.br',
    // Sul
    'ufrgs.br', 'ufpr.br', 'ufsc.br', 'pucrs.br',
    // Nordeste
    'ufba.br', 'ufpe.br', 'ufc.br', 'aluno.uece.br', 'ufpb.br', 'ufrn.br',
    // Centro-Oeste
    'unb.br', 'ufg.br', 'ufms.br', 'ufmt.br',
    // Norte
    'ufpa.br', 'ufam.br',
    // Institutos de Pesquisa
    'fiocruz.br', 'inpe.br', 'embrapa.br', 'lnls.br'
];

const RegisterPage: React.FC = () => {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [institution, setInstitution] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const t = useTranslations();

    const validateEmail = (email: string) => {
        if (!email.includes('@')) return false;
        const domain = email.split('@')[1];
        return institutionalDomains.includes(domain) || domain.endsWith('.edu.br');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!firstName.trim() || !lastName.trim() || !institution.trim()) {
            setError("Por favor, preencha todos os campos obrigatórios (Nome, Sobrenome, Instituição).");
            return;
        }
        if (!validateEmail(email)) { setError(t.register.error.invalidEmail); return; }
        if (password.length < 6 || !/[A-Z]/.test(password) || !/\d/.test(password)) { setError(t.register.error.passwordRequirements); return; }
        if (password !== confirmPassword) { setError(t.register.error.passwordsDoNotMatch); return; }
        
        if (IS_PREVIEW_MODE) {
            if (getMockUsers().find(u => u.email === email)) {
                setError(t.register.error.emailExists);
                return;
            }
            addMockUser({
                id: `mock-user-${Date.now()}`,
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email,
                password,
                institution: institution.trim(),
                primaryRole: '', // No longer collected at registration
                isVerified: true, // Auto-verified
                isAnonymous: false,
                photoUrl: undefined,
            });
            alert(t.register.successMessage);
            navigate('/login');
        } else if (supabase) {
            const { error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        first_name: firstName.trim(),
                        last_name: lastName.trim(),
                        institution: institution.trim(),
                        primary_role: '', // Set as empty, user can update later
                        is_anonymous: false,
                        is_verified: true,
                    },
                },
            });

            if (authError) { 
                setError(authError.message); 
                return; 
            }

            alert(t.register.successMessage);
            navigate('/login');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-brand-blue-dark via-slate-900 to-slate-900 text-white flex items-center justify-center p-4">
            <div className="relative max-w-md w-full bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-lg p-8 space-y-4 border border-slate-700">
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
                    <h2 className="text-3xl font-bold text-white font-serif">{t.register.title}</h2>
                    <p className="text-slate-300 mt-2">{t.register.subtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="firstName" className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <UserIcon className="w-4 h-4" />
                            {t.register.firstNameLabel}
                        </label>
                        <input id="firstName" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder={t.register.firstNamePlaceholder} required className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                    </div>
                    <div>
                        <label htmlFor="lastName" className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <UserIcon className="w-4 h-4" />
                            {t.register.lastNameLabel}
                        </label>
                        <input id="lastName" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder={t.register.lastNamePlaceholder} required className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                    </div>
                    <div>
                        <label htmlFor="institution" className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <BuildingIcon className="w-4 h-4" />
                            {t.register.institutionLabel}
                        </label>
                        <input id="institution" type="text" value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder={t.register.institutionPlaceholder} required className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                    </div>
                    <div>
                        <label htmlFor="email" className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <EnvelopeIcon className="w-4 h-4" />
                            {t.register.emailLabel}
                        </label>
                        <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.register.emailPlaceholder} className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                    </div>
                    <div>
                        <label htmlFor="password"className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <LockClosedIcon className="w-4 h-4" />
                            {t.register.passwordLabel}
                        </label>
                        <input id="password" name="password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t.register.passwordPlaceholder} className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                        <p className="text-xs text-blue-400 mt-2">{t.register.passwordRequirement}</p>
                    </div>
                    <div>
                        <label htmlFor="confirm-password"className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <LockClosedIcon className="w-4 h-4" />
                            {t.register.confirmPasswordLabel}
                        </label>
                        <input id="confirm-password" name="confirm-password" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder={t.register.passwordPlaceholder} className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                    </div>
                    
                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                    <div className="pt-2">
                        <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors">{t.register.submitButton}</button>
                    </div>
                </form>

                <div className="text-center">
                    <p className="text-sm text-slate-400">
                        {t.register.alreadyHaveAccountPrompt}{' '}
                        <Link to="/login" className="font-medium text-brand-yellow hover:text-yellow-400">{t.register.loginLink}</Link>
                    </p>
                </div>
                <div className="bg-slate-700/50 p-4 rounded-lg">
                    <div className="flex items-start">
                        <div className="flex-shrink-0 pt-0.5"><WarningIcon className="h-5 w-5 text-yellow-500" /></div>
                        <div className="ml-3"><p className="text-sm text-slate-300">{t.register.institutionalEmailWarning}</p></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;