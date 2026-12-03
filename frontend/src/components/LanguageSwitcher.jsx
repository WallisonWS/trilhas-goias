import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import './LanguageSwitcher.css';

const LanguageSwitcher = ({ compact = false, singleButton = false, className = '' }) => {
  const { lang, setLang, languages, t } = useLanguage();
  const current = languages.find((l) => l.code === lang) || languages[0];

  if (singleButton) {
    const cycleLang = () => {
      const idx = languages.findIndex((l) => l.code === lang);
      const next = languages[(idx + 1) % languages.length];
      setLang(next.code);
    };
    return (
      <button
        type="button"
        className={`tb-lang-single-btn ${className}`}
        onClick={cycleLang}
        title={`${t('nav.languageLabel')}: ${current.label}`}
        aria-label={`${t('nav.languageLabel')}: ${current.label}`}
      >
        {current.short}
      </button>
    );
  }

  return (
    <div
      className={`tb-lang-switcher ${compact ? 'compact' : ''} ${className}`}
      role="group"
      aria-label={t('nav.languageLabel')}
    >
      {!compact && <Globe size={13} className="tb-lang-globe" />}
      {languages.map((item) => (
        <button
          key={item.code}
          type="button"
          className={`tb-lang-btn ${lang === item.code ? 'active' : ''}`}
          onClick={() => setLang(item.code)}
          title={item.label}
          aria-pressed={lang === item.code}
        >
          {item.short}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;
