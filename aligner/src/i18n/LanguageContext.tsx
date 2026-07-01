import React, {createContext, useContext, useMemo, useState} from 'react';
import {I18nManager} from 'react-native';
import {translations, Language, Translations} from './translations';

type Ctx = {
  language: Language;
  setLanguage: (l: Language) => void;
};

const LanguageContext = createContext<Ctx | null>(null);

function getDeviceLanguage(): Language {
  const locale = I18nManager.getConstants().localeIdentifier ?? '';
  return locale.toLowerCase().startsWith('de') ? 'de' : 'en';
}

export function LanguageProvider({children}: {children: React.ReactNode}) {
  const [language, setLanguage] = useState<Language>(getDeviceLanguage);
  const value = useMemo(() => ({language, setLanguage}), [language]);
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): Ctx {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

export function useT<K extends keyof Translations>(section: K): Translations[K] {
  const {language} = useLanguage();
  return translations[language][section];
}
