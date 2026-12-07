"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  cycleTheme: () => void;
}

const STORAGE_KEY = "portfolio-theme";

const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined
);

const THEMES: Theme[] = ["light", "dark"];

export function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [theme, setThemeState] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      const savedTheme = localStorage.getItem(STORAGE_KEY);

      if (
        savedTheme === "dark" ||
        savedTheme === "light"
      ) {
        setThemeState(savedTheme);
      } else {
        const prefersDark = window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches;

        setThemeState(prefersDark ? "dark" : "light");
      }

      setMounted(true);
    });
  }, []);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    const root = document.documentElement;

    root.classList.toggle("dark", theme === "dark");
    root.dataset.theme = theme;
    root.style.colorScheme = theme === "dark" ? "dark" : "light";

    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme, mounted]);

  function setTheme(next: Theme) {
    setThemeState(next);
  }

  function cycleTheme() {
    setThemeState((currentTheme) => {
      const index = THEMES.indexOf(currentTheme);
      return THEMES[(index + 1) % THEMES.length];
    });
  }

  function toggleTheme() {
    cycleTheme();
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        cycleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
}