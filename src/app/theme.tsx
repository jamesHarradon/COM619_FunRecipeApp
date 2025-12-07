/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *  http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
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
