'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

type Theme = 'default' | 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  applyTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'default',
  setTheme: () => {},
  applyTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { data: session, status } = useSession();
  const [theme, setThemeState] = useState<Theme>('default');
  const [mounted, setMounted] = useState(false);

  // Mark as mounted on client
  useEffect(() => {
    setMounted(true);
  }, []);

  // Initialize theme from session or localStorage
  useEffect(() => {
    if (!mounted) return;
    if (status === 'loading') return;

    let initialTheme: Theme = 'default';

    // Priority 1: Session theme (if logged in)
    if (session?.user?.theme) {
      initialTheme = session.user.theme as Theme;
    } else {
      // Priority 2: localStorage
      const stored = localStorage.getItem('theme') as Theme;
      if (
        stored &&
        (stored === 'light' || stored === 'dark' || stored === 'default')
      ) {
        initialTheme = stored;
      }
    }

    setThemeState(initialTheme);
    applyThemeToDOM(initialTheme);
  }, [session?.user?.theme, status, mounted]);

  // Apply theme to DOM
  const applyThemeToDOM = (themeToApply: Theme) => {
    if (!mounted) return;

    document.documentElement.classList.remove('light', 'dark');

    if (themeToApply === 'light' || themeToApply === 'dark') {
      document.documentElement.classList.add(themeToApply);
    }

    localStorage.setItem('theme', themeToApply);
  };

  // Apply theme whenever it changes
  useEffect(() => {
    if (!mounted) return;
    applyThemeToDOM(theme);
  }, [theme, mounted]);

  // Set theme (for UI interactions)
  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  // Force apply theme (for after save)
  const applyTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    applyThemeToDOM(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, applyTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
