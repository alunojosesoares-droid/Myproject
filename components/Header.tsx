import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTranslations } from '../hooks/useTranslations';
import { LogoIcon, SearchIcon, UserIcon } from './icons/Icons';
import LanguageSwitcher from './LanguageSwitcher';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const t = useTranslations();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-40">
      <div className="container mx-auto px-6 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 text-white">
          <LogoIcon className="w-8 h-8 text-brand-yellow" />
          <span className="text-xl font-bold font-serif">MeOrienta</span>
        </Link>
        
        <nav className="hidden md:flex items-center gap-6 text-slate-300">
          <Link to="/rankings" className="hover:text-white transition-colors">{t.header.rankings}</Link>
          <Link to="/about" className="hover:text-white transition-colors">{t.header.about}</Link>
          <Link to="/awards" className="hover:text-white transition-colors">{t.header.awards}</Link>
          {user?.email === 'admin@meorienta.com' && (
            <Link to="/admin/dashboard" className="text-yellow-400 hover:text-yellow-300 transition-colors">Painel Admin</Link>
          )}
        </nav>

        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/profile" className="flex items-center gap-2 hover:bg-slate-700 p-2 rounded-lg transition-colors">
                {user.photoUrl ? (
                  <img src={user.photoUrl} alt={user.firstName || 'User Avatar'} className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <div className="w-8 h-8 bg-slate-700 flex items-center justify-center rounded-full">
                    <UserIcon className="w-5 h-5 text-slate-400" />
                  </div>
                )}
                <span className="text-white font-medium hidden sm:block">{user.firstName}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold py-2 px-4 rounded-lg transition-colors text-sm"
              >
                {t.header.logout}
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm"
            >
              {t.header.login}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;