import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ThemeContext } from "./ThemeContext";

const THEME_STORAGE_KEY = "videotube-theme";
const TRANSITION_CLASS = "theme-transitioning";
const TRANSITION_DURATION_MS = 300;

function getInitialTheme() {
  if (typeof window === "undefined") return "light";
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      return stored;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);
  const transitionTimerRef = useRef(null);

  useEffect(() => {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
      document.documentElement.classList.remove(TRANSITION_CLASS);
    };
  }, []);

  const triggerSmoothTransition = useCallback(() => {
    const root = document.documentElement;
    root.classList.add(TRANSITION_CLASS);
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = setTimeout(() => {
      root.classList.remove(TRANSITION_CLASS);
      transitionTimerRef.current = null;
    }, TRANSITION_DURATION_MS);
  }, []);

  const setTheme = useCallback(
    (nextTheme) => {
      triggerSmoothTransition();
      setThemeState(nextTheme);
    },
    [triggerSmoothTransition]
  );

  const toggleTheme = useCallback(() => {
    triggerSmoothTransition();
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
  }, [triggerSmoothTransition]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === "dark",
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
