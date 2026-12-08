import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import en from './locales/en.json';
import am from './locales/am.json';
import om from './locales/om.json';

export type SupportedLang = 'en' | 'om' | 'am';

const LOCALES: Record<SupportedLang, Record<string, unknown>> = { en, om, am };
const STORAGE_KEY = 'gw_lang';

export const LANGUAGE_OPTIONS: Array<{ code: SupportedLang; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'om', label: 'Afaan Oromoo' },
  { code: 'am', label: 'አማርኛ' },
];

function getInitialLang(): SupportedLang {
  if (typeof window === 'undefined') return 'en';
  const stored = window.localStorage?.getItem?.(STORAGE_KEY);
  if (stored === 'en' || stored === 'om' || stored === 'am') return stored;
  return 'en';
}

function resolvePath(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

interface I18nContextValue {
  lang: SupportedLang;
  setLang: (lang: SupportedLang) => void;
  t: (key: string) => string;
  tObject: <T>(key: string) => T;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<SupportedLang>(getInitialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage?.setItem?.(STORAGE_KEY, lang);
  }, [lang]);

  const setLang = useCallback((next: SupportedLang) => {
    setLangState(next);
  }, []);

  const t = useCallback(
    (key: string): string => {
      const value = resolvePath(LOCALES[lang], key) ?? resolvePath(LOCALES.en, key);
      return typeof value === 'string' ? value : key;
    },
    [lang]
  );

  const tObject = useCallback(
    <T,>(key: string): T => {
      const value = resolvePath(LOCALES[lang], key) ?? resolvePath(LOCALES.en, key);
      return value as T;
    },
    [lang]
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t, tObject }}>{children}</I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
