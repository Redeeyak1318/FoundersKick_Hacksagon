import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../auth/AuthContext';

const ThemeContext = createContext(null);

const STORAGE_KEY = 'founderskick-theme';
const VALID_THEMES = ['dark', 'light'];

export function ThemeProvider({ children }) {
  const { user } = useAuth();
  const [theme, setThemeState] = useState(() => {
    // Initialize from localStorage synchronously to prevent flash
    const saved = localStorage.getItem(STORAGE_KEY);
    return VALID_THEMES.includes(saved) ? saved : 'dark';
  });
  const isInitialMount = useRef(true);
  const supabaseSyncRef = useRef(false);

  // ── Apply theme to DOM ──────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  // ── Fetch theme from Supabase on login ──────────────────────────────
  useEffect(() => {
    if (!user?.id || !supabase) return;

    const fetchTheme = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('theme_preference')
          .eq('id', user.id)
          .single();

        if (!error && data?.theme_preference && VALID_THEMES.includes(data.theme_preference)) {
          setThemeState(data.theme_preference);
          supabaseSyncRef.current = true;
        }
      } catch (err) {
        console.error('[ThemeContext] Failed to fetch theme preference:', err);
      }
    };

    fetchTheme();
  }, [user?.id]);

  // ── Persist theme to Supabase when it changes (after initial load) ──
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (!user?.id || !supabase) return;

    // Skip saving the theme that was just loaded from Supabase
    if (supabaseSyncRef.current) {
      supabaseSyncRef.current = false;
      return;
    }

    const saveTheme = async () => {
      try {
        const { error } = await supabase
          .from('profiles')
          .update({ theme_preference: theme })
          .eq('id', user.id);

        if (error) {
          console.error('[ThemeContext] Failed to save theme preference:', error);
        }
      } catch (err) {
        console.error('[ThemeContext] Unexpected error saving theme:', err);
      }
    };

    saveTheme();
  }, [theme, user?.id]);

  // ── Toggle handler ──────────────────────────────────────────────────
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setTheme = useCallback((newTheme) => {
    if (VALID_THEMES.includes(newTheme)) {
      setThemeState(newTheme);
    }
  }, []);

  const value = {
    theme,
    toggleTheme,
    setTheme,
    isDark: theme === 'dark',
    isLight: theme === 'light',
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
