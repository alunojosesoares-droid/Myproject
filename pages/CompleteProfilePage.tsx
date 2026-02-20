import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTranslations } from '../hooks/useTranslations';
import { GraduationCapIcon, UserIcon, BuildingIcon } from '../components/icons/Icons';
import LanguageSwitcher from '../components/LanguageSwitcher';

const CompleteProfilePage: React.FC = () => {
    const { user, updateUser, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const t = useTranslations();

    const [name, setName] = useState('');
    const [institution, setInstitution] = useState('');
    const [primaryRole, setPrimaryRole] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                // If auth is done loading and there's no user, go to login.
                navigate('/login', { replace: true });
            } else if (user.isVerified && user.name) {
                // If user is verified and has a name, they don't belong on this page.
                navigate('/', { replace: true });
            }
            // Otherwise, stay on this page to let the user complete their profile.
        }
    }, [user, authLoading, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!name.trim() || !institution.trim() || !primaryRole.trim()) {
            setError(t.completeProfilePage.error.allFieldsRequired);
            return;
        }
        setLoading(true);
        // This function updates the user's profile.
        // After it's done, the `user` object in the context will update,
        // which will trigger the `useEffect` above to handle the navigation correctly.
        await updateUser({
            name: name.trim(),
            institution: institution.trim(),
            primaryRole: primaryRole.trim(),
        });
        setLoading(false);
        // We no longer call navigate('/') here to prevent the race condition.
    };

    // This check prevents a flash of the form for users who are already complete
    // and are just waiting for the useEffect to redirect them.
    if (authLoading || !user || (user.isVerified && user.name)) {
        return <div className="min-h-screen bg-slate-900" />;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-brand-blue-dark via-slate-900 to-slate-900 text-white flex items-center justify-center p-4">
            <div className="relative max-w-md w-full bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-lg p-8 space-y-4 border border-slate-700">
                <div className="absolute top-4 right-6">
                    <LanguageSwitcher />
                </div>
                <div className="text-center pt-8">
                    <div className="inline-block bg-slate-700/50 p-4 rounded-full mb-4">
                        <GraduationCapIcon className="h-10 w-10 text-brand-yellow" />
                    </div>
                    <h2 className="text-3xl font-bold text-white font-serif">{t.completeProfilePage.title}</h2>
                    <p className="text-slate-300 mt-2">{t.completeProfilePage.subtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <UserIcon className="w-4 h-4" />
                            {t.register.nameLabel}
                        </label>
                        <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.register.namePlaceholder} required className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                    </div>
                    <div>
                        <label htmlFor="institution" className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <BuildingIcon className="w-4 h-4" />
                            {t.register.institutionLabel}
                        </label>
                        <input id="institution" type="text" value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder={t.register.institutionPlaceholder} required className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                    </div>
                    <div>
                        <label htmlFor="primaryRole" className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1">
                            <GraduationCapIcon className="w-4 h-4" />
                            {t.register.degreeLabel}
                        </label>
                        <input id="primaryRole" type="text" value={primaryRole} onChange={(e) => setPrimaryRole(e.target.value)} placeholder={t.register.degreePlaceholder} required className="w-full px-4 py-2 text-white bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                    </div>
                    
                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                    
                    <div className="pt-2">
                        <button type="submit" disabled={loading} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors disabled:bg-slate-500">
                            {loading ? t.completeProfilePage.savingButton : t.completeProfilePage.submitButton}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CompleteProfilePage;