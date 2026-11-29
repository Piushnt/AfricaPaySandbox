'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type ThemeId = 'warm-sage' | 'skeuo-fintech' | 'vertix';

type ThemeContextValue = {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
};

const STORAGE_KEY = 'psa-ui-theme-v1';
const DEFAULT_THEME: ThemeId = 'warm-sage';
const validThemes: ThemeId[] = ['warm-sage', 'skeuo-fintech', 'vertix'];
const ThemeContext = createContext<ThemeContextValue | null>(null);

function isTheme(value: string | null): value is ThemeId {
  return value !== null && validThemes.includes(value as ThemeId);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);

  useEffect(() => {
    let stored: string | null = null;
    try { stored = window.localStorage.getItem(STORAGE_KEY); } catch { /* Le thème par défaut reste disponible sans stockage local. */ }
    const apply = (value: string | null) => {
      const next = isTheme(value) ? value : DEFAULT_THEME;
      document.documentElement.dataset.theme = next;
      setThemeState(next);
    };
    apply(stored);
    const onStorage = (event: StorageEvent) => { if (event.key === STORAGE_KEY) apply(event.newValue); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setTheme = (nextTheme: ThemeId) => {
    setThemeState(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    try { window.localStorage.setItem(STORAGE_KEY, nextTheme); } catch { /* Le thème reste appliqué à l’onglet courant. */ }
  };

  const value = useMemo(() => ({ theme, setTheme }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme doit être utilisé dans ThemeProvider.');
  return value;
}
