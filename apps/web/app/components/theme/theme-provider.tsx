"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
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

const THEMES: Theme[] = ["dark", "light"];

function resolveStoredTheme(): Theme {
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEY);
    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }
  } catch {
    // Fallback safely to dark mode when storage is unavailable
  }

  return "dark";
}

function applyThemeToDocument(theme: Theme) {
  const root = document.documentElement;

  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

export function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const isInitialized = useRef(false);

  useEffect(() => {
    const initialTheme = resolveStoredTheme();

    applyThemeToDocument(initialTheme);

    try {
      localStorage.setItem(STORAGE_KEY, initialTheme);
    } catch {
      // Ignore storage write failures (e.g. private mode)
    }

    isInitialized.current = true;
    queueMicrotask(() => {
      setThemeState(initialTheme);
    });
  }, []);

  useEffect(() => {
    if (!isInitialized.current) {
      return;
    }

    applyThemeToDocument(theme);

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage write failures (e.g. private mode)
    }
  }, [theme]);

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