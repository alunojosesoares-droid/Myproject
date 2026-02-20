import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import type { Language } from '../types';

const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as Language);
  };

  return (
    <div className="relative">
      <select
        value={language}
        onChange={handleLanguageChange}
        className="bg-slate-800 text-slate-300 text-sm rounded-md focus:ring-yellow-500 focus:border-yellow-500 block w-full pl-3 pr-8 py-1.5 border border-slate-600 hover:bg-slate-700"
        aria-label="Select language"
      >
        <option value="pt">🇧🇷 PT</option>
        <option value="en">🇺🇸 EN</option>
        <option value="es">🇪🇸 ES</option>
      </select>
    </div>
  );
};

export default LanguageSwitcher;