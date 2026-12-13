// ThemeContext.jsx: the app's look (Modern or Retro) and the switch between them.
//
// Exports:
//   THEMES         { themeId: label } shown in the top bar's Theme menu
//   ThemeProvider  wraps the app (main.jsx); sets <html data-theme> and remembers the choice
//   useTheme()     { theme, setTheme(themeId) }
// Variables:
//   KEY   where the choice is remembered in localStorage

import { createContext, useContext, useEffect, useState } from "react";

// The look of the whole app: "modern" (the default) or "geocities" (a 1990s
// personal home page). The choice is remembered in this browser only.
// The theme is set as <html data-theme="…">, and styles/themes/*.css restyle
// the app for it.
export const THEMES = { modern: "Modern", geocities: "Retro" };
const KEY = "ams-swe:theme";

const ThemeContext = createContext(null);

// The theme this browser picked last time, or "modern".
function savedTheme() {
  try {
    const theme = localStorage.getItem(KEY);
    return THEMES[theme] ? theme : "modern";
  } catch {
    return "modern";
  }
}

// Provides the current theme and keeps <html data-theme> and localStorage in sync.
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(savedTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // Private windows can block storage; the theme just won't be remembered.
    }
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

// The current theme. Use inside <ThemeProvider>.
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
