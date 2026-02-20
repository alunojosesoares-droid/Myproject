import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { Language } from '../types';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const getInitialLanguage = (): Language => {
    try {
        if (typeof window !== 'undefined' && window.localStorage) {
            const storedLang = localStorage.getItem('language');
            if (storedLang && (storedLang === 'pt' || storedLang === 'en' || storedLang === 'es')) {
                return storedLang as Language;
            }
        }
        if (typeof navigator !== 'undefined' && navigator.language) {
            const browserLang = navigator.language.split('-')[0];
            if (browserLang === 'en' || browserLang === 'es') {
                return browserLang;
            }
        }
    } catch (error) {
        console.warn("Could not access browser storage or language settings:", error);
    }
    return 'pt'; // Fallback to default
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage());

  useEffect(() => {
    try {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem('language', language);
        }
        if (typeof document !== 'undefined') {
            document.documentElement.lang = language;
        }
    } catch (error) {
        console.warn("Could not set language in localStorage or document:", error);
    }
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
