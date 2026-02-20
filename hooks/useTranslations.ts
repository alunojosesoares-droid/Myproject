import { useLanguage } from '../contexts/LanguageContext';
import { translations } from '../lib/translations';
import type { Language } from '../types';

// Helper to access nested properties from a string path
const getNested = (obj: any, path: string) => path.split('.').reduce((acc, part) => acc && acc[part], obj);

// Maps the base data values (assumed to be Portuguese or specific English terms) to translation keys.
const valueToKeyMap: { [key: string]: string } = {
  // Institutions
  'Universidade de São Paulo (USP)': 'data.institutions.usp',
  'Universidade de São Paulo': 'data.institutions.usp',
  'usp': 'data.institutions.usp',
  'Universidade Federal do Rio de Janeiro (UFRJ)': 'data.institutions.ufrj',
  'Universidade Federal do Rio de Janeiro': 'data.institutions.ufrj',
  'ufrj': 'data.institutions.ufrj',
  'Universidade Federal de São Carlos (UFSCar)': 'data.institutions.ufscar',
  'Universidade Federal de São Carlos': 'data.institutions.ufscar',
  'ufscar': 'data.institutions.ufscar',
  // Areas
  'Inteligência Artificial': 'data.areas.ai',
  'Bioquímica': 'data.areas.biochemistry',
  'Endophytes': 'data.areas.endophytes',
  'Química de Materiais': 'data.areas.materials_chemistry',
  'Microbiologia': 'data.areas.microbiology',
  'Engenharia e Ciência de Materiais': 'data.areas.materials_engineering',
  'Vitreous Materials': 'data.areas.vitreous_materials',
  // Roles
  'Doutorando em IA': 'data.roles.phd_candidate_ai',
  'Doutorando em Química': 'data.roles.phd_candidate_chemistry',
  'Químico': 'data.roles.chemist',
};

export const useTranslations = () => {
  const { language } = useLanguage();

  const current = translations[language as Language] || translations.pt;

  /**
   * Translates specific data strings (like institution names or areas) 
   * by looking up a mapping to a translation key.
   * @param value The string value from the data source (e.g., 'Universidade de São Paulo (USP)').
   * @returns The translated string if found, otherwise the original value.
   */
  const translateData = (value: string | undefined): string => {
    if (!value) return '';
    const trimmedValue = value.trim();
    // Try original value first, then lowercase for case-insensitivity on abbreviations
    const key = valueToKeyMap[trimmedValue] || valueToKeyMap[trimmedValue.toLowerCase()];
    if (key) {
      const translatedValue = getNested(current, key);
      return translatedValue || value; // Fallback to original value if key is invalid for current language
    }
    return value;
  };

  // Return the original translation object augmented with the data translation function.
  // This maintains compatibility with existing `t.some.key` calls.
  return { ...current, translateData };
};
