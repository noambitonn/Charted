import { useEffect, useState } from 'react';
import type { Language } from './text';

const KEY = 'charted-language';

/** The app opens in Hebrew until another language is chosen. */
export function readLanguage(storage: () => Pick<Storage, 'getItem'>): Language {
  try {
    return storage().getItem(KEY) === 'en' ? 'en' : 'he';
  } catch {
    return 'he';
  }
}

/** The language of the app, which the phone remembers. */
export function useLanguage() {
  const [language, setLanguage] = useState(() => readLanguage(() => window.localStorage));
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(KEY, language);
    } catch {
      // The choice lasts until the page is closed.
    }
  }, [language]);
  return { language, switchLanguage: () => setLanguage(language === 'he' ? 'en' : 'he') };
}
