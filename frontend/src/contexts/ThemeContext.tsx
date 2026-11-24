import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export type ThemeMode = 'light' | 'dark';
export type AccentColor = 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'violet';

export const ACCENT_PALETTES: Record<
  AccentColor,
  {
    label: string;
    light: { bg: string; hover: string; active: string; text: string };
    dark: { bg: string; hover: string; active: string; text: string };
  }
> = {
  indigo: {
    label: 'Indigo',
    light: { bg: '#4f46e5', hover: '#4338ca', active: '#3730a3', text: '#ffffff' },
    dark: { bg: '#6366f1', hover: '#4f46e5', active: '#4338ca', text: '#ffffff' },
  },
  emerald: {
    label: 'Emerald',
    light: { bg: '#059669', hover: '#047857', active: '#065f46', text: '#ffffff' },
    dark: { bg: '#10b981', hover: '#059669', active: '#047857', text: '#022c22' },
  },
  amber: {
    label: 'Amber',
    light: { bg: '#d97706', hover: '#b45309', active: '#92400e', text: '#ffffff' },
    dark: { bg: '#f59e0b', hover: '#d97706', active: '#b45309', text: '#0f172a' },
  },
  rose: {
    label: 'Rose',
    light: { bg: '#e11d48', hover: '#be123c', active: '#9f1239', text: '#ffffff' },
    dark: { bg: '#f43f5e', hover: '#e11d48', active: '#be123c', text: '#ffffff' },
  },
  sky: {
    label: 'Sky',
    light: { bg: '#0284c7', hover: '#0369a1', active: '#075985', text: '#ffffff' },
    dark: { bg: '#0ea5e9', hover: '#0284c7', active: '#0369a1', text: '#082f49' },
  },
  violet: {
    label: 'Violet',
    light: { bg: '#7c3aed', hover: '#6d28d9', active: '#5b21b6', text: '#ffffff' },
    dark: { bg: '#8b5cf6', hover: '#7c3aed', active: '#6d28d9', text: '#ffffff' },
  },
};

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  lightAccent: AccentColor;
  darkAccent: AccentColor;
  setLightAccent: (accent: AccentColor) => void;
  setDarkAccent: (accent: AccentColor) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = 'gw_theme';
const LIGHT_ACCENT_KEY = 'gw_accent_light';
const DARK_ACCENT_KEY = 'gw_accent_dark';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage?.getItem?.(STORAGE_KEY);
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialAccent(key: string): AccentColor {
  if (typeof window === 'undefined') return 'indigo';
  const stored = window.localStorage?.getItem?.(key) as AccentColor | null;
  if (stored && stored in ACCENT_PALETTES) return stored;
  return 'indigo';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [lightAccent, setLightAccentState] = useState<AccentColor>(() =>
    getInitialAccent(LIGHT_ACCENT_KEY)
  );
  const [darkAccent, setDarkAccentState] = useState<AccentColor>(() =>
    getInitialAccent(DARK_ACCENT_KEY)
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    window.localStorage?.setItem?.(STORAGE_KEY, theme);

    const activeAccent = theme === 'dark' ? darkAccent : lightAccent;
    const tokens = ACCENT_PALETTES[activeAccent][theme];
    root.style.setProperty('--btn-primary-bg', tokens.bg);
    root.style.setProperty('--btn-primary-hover', tokens.hover);
    root.style.setProperty('--btn-primary-active', tokens.active);
    root.style.setProperty('--btn-primary-text', tokens.text);
  }, [theme, lightAccent, darkAccent]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const setLightAccent = useCallback((accent: AccentColor) => {
    setLightAccentState(accent);
    window.localStorage?.setItem?.(LIGHT_ACCENT_KEY, accent);
  }, []);

  const setDarkAccent = useCallback((accent: AccentColor) => {
    setDarkAccentState(accent);
    window.localStorage?.setItem?.(DARK_ACCENT_KEY, accent);
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        lightAccent,
        darkAccent,
        setLightAccent,
        setDarkAccent,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
