import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import type { Language } from '@/shared/i18n';

export function useLanguage() {
  const { i18n } = useTranslation();
  const language = (i18n.resolvedLanguage ?? i18n.language) as Language;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (next: Language) => {
    void i18n.changeLanguage(next);
    try {
      localStorage.setItem('language', next);
    } catch {
      // ignore write failures
    }
    // Keep the URL in sync with the explicit choice: getInitialLanguage() reads the
    // path on the next load, so without this a reload on /pt/ after switching to
    // English would silently switch back to Portuguese.
    const { pathname, search, hash } = window.location;
    const isPtPath = pathname.startsWith('/pt');
    if (next === 'pt' && !isPtPath) {
      window.history.replaceState(null, '', `/pt/${search}${hash}`);
    } else if (next === 'en' && isPtPath) {
      window.history.replaceState(null, '', `/${search}${hash}`);
    }
  };

  return { language, setLanguage };
}
