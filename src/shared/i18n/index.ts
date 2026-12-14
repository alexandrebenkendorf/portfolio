import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './en';
import { pt } from './pt';

export type Language = 'en' | 'pt';

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') {
    // Server-side render pass (see src/entry-server.tsx) — the script sets the
    // locale explicitly via i18n.changeLanguage() before rendering each page.
    return 'en';
  }
  if (window.location.pathname.startsWith('/pt')) {
    return 'pt';
  }
  try {
    const saved = localStorage.getItem('language');
    if (saved === 'en' || saved === 'pt') {
      return saved;
    }
  } catch {
    // localStorage unavailable (private browsing, etc.) — fall back to browser language
  }
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

// eslint-disable-next-line import/no-named-as-default-member -- i18next's default export exposes `use`/`init` as instance methods; this is the documented usage, not a mixed-up named import
void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    pt: { translation: pt },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
