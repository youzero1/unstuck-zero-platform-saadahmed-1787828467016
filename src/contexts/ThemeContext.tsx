import React, { createContext, useContext, useState, useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export type Theme = "light" | "dark" | "retro" | "terminal" | "calm";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({ theme: "dark", setTheme: () => {} });

const ALL_THEMES: Theme[] = ["light", "dark", "retro", "terminal", "calm"];

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // SSR-safe: server and first client render default to dark.
  const [theme, setThemeRaw] = useState<Theme>("dark");
  const [hydrated, setHydrated] = useState(false);
  const setTheme = (t: Theme) => {
    trackEvent('theme_changed', { theme: t });
    // An explicit pick sticks from now on, no more surprise theme on each visit.
    try {
      localStorage.setItem("summon-theme-locked", "1");
    } catch {
      // storage unavailable, fall through
    }
    setThemeRaw(t);
  };

  useEffect(() => {
    const saved = localStorage.getItem("summon-theme") as Theme | null;
    const locked = localStorage.getItem("summon-theme-locked") === "1";

    if (locked && saved && ALL_THEMES.includes(saved)) {
      setThemeRaw(saved);
    } else {
      setThemeRaw("dark");
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("summon-theme", theme);
    const root = document.documentElement;
    root.classList.remove("theme-light", "theme-dark", "theme-retro", "theme-terminal", "theme-calm");
    root.classList.add(`theme-${theme}`);
  }, [theme, hydrated]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
