import React, {createContext, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {I18nManager} from 'react-native';
import {translations, Language, Translations} from './translations';
import {STORAGE_KEYS, loadJSON, saveJSON} from '../storage/persistedStorage';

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
  const [hydrated, setHydrated] = useState(false);
  const hydratedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    loadJSON<Language>(STORAGE_KEYS.language, getDeviceLanguage()).then(stored => {
      if (cancelled) return;
      setLanguage(stored);
      hydratedRef.current = true;
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    saveJSON(STORAGE_KEYS.language, language);
  }, [language]);

  const value = useMemo(() => ({language, setLanguage}), [language]);

  if (!hydrated) return null;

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
