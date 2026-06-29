import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'asset_portal_theme';

const ThemeContext = createContext(null);

function getInitialTheme(isAdmin) {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* ignore */
  }
  return isAdmin ? 'dark' : 'light';
}

export function ThemeProvider({ children, isAdmin = false }) {
  const [theme, setThemeState] = useState(() => getInitialTheme(isAdmin));

  const setTheme = useCallback((mode) => {
    if (mode !== 'light' && mode !== 'dark') return;
    setThemeState(mode);
    localStorage.setItem(STORAGE_KEY, mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  }, [theme, setTheme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isLight: theme === 'light',
        isDark: theme === 'dark',
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
