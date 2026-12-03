import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from '../i18n/translations';

const LANG_STORAGE_KEY = 'tb_language';
const LanguageContext = createContext(null);

function detectInitialLanguage() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && TRANSLATIONS[saved]) return saved;
  } catch {
    // ignore storage errors
  }
  if (typeof navigator !== 'undefined') {
    const navLang = (navigator.language || navigator.userLanguage || 'pt').toLowerCase();
    if (navLang.startsWith('es')) return 'es';
    if (navLang.startsWith('en')) return 'en';
  }
  return 'pt';
}

function getNested(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(detectInitialLanguage);

  const setLang = useCallback((nextCode) => {
    if (!TRANSLATIONS[nextCode]) return;
    setLangState(nextCode);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextCode);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const meta = SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];
    if (typeof document !== 'undefined') {
      document.documentElement.lang = meta.htmlLang;
      const titleText = TRANSLATIONS[lang]?.meta?.title;
      if (titleText) document.title = titleText;
    }
  }, [lang]);

  const t = useCallback(
    (key, vars = null) => {
      let val = getNested(TRANSLATIONS[lang], key);
      if (val === undefined) val = getNested(TRANSLATIONS.pt, key);
      if (typeof val !== 'string') return val ?? key;
      if (vars && typeof vars === 'object') {
        return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
      }
      return val;
    },
    [lang]
  );

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      languages: SUPPORTED_LANGUAGES
    }),
    [lang, setLang, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'pt',
      setLang: () => {},
      t: (k) => getNested(TRANSLATIONS.pt, k) ?? k,
      languages: SUPPORTED_LANGUAGES
    };
  }
  return ctx;
};
