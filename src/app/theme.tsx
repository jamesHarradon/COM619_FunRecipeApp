/*
 * Copyright (C) 2024 FunRecipe
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

'use client';
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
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

  // Apply theme to DOM
  const applyThemeToDOM = useCallback(
    (themeToApply: Theme) => {
      if (!mounted) return;
      document.documentElement.classList.remove('light', 'dark');
      if (themeToApply === 'light' || themeToApply === 'dark') {
        document.documentElement.classList.add(themeToApply);
      }
      localStorage.setItem('theme', themeToApply);
    },
    [mounted],
  );

  // Initialize theme from session or localStorage
  useEffect(() => {
    if (!mounted) return;

    let initialTheme: Theme = 'default';

    // Priority 1: localStorage (check first for immediate application)
    const stored = localStorage.getItem('theme') as Theme;
    if (
      stored &&
      (stored === 'light' || stored === 'dark' || stored === 'default')
    ) {
      initialTheme = stored;
    }

    // Priority 2: Session theme (if logged in and available, override localStorage)
    if (status !== 'loading' && session?.user?.theme) {
      initialTheme = session.user.theme as Theme;
    }

    setThemeState(initialTheme);
    applyThemeToDOM(initialTheme);
  }, [session?.user?.theme, status, mounted, applyThemeToDOM]);

  // Apply theme whenever it changes
  useEffect(() => {
    if (!mounted) return;
    applyThemeToDOM(theme);
  }, [theme, mounted, applyThemeToDOM]);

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
