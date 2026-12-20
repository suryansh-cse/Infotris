"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  THEME_KEY,
  readStoredPreference,
  resolveTheme,
  type ThemePreference,
} from "@/lib/theme";

type ThemeContextValue = {
  preference: ThemePreference;
  resolved: "light" | "dark";
  setPreference: (p: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  preference: "system",
  resolved: "dark",
  setPreference: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  // Lazy initialisers — read localStorage and matchMedia once on first render,
  // avoiding a synchronous setState inside useEffect (react-hooks/set-state-in-effect).
  const [preference, setPreferenceState] = useState<ThemePreference>(
    () => readStoredPreference(),
  );
  const [systemDark, setSystemDark] = useState<boolean>(
    () =>
      typeof window !== "undefined"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
        : true,
  );

  // Subscribe to OS colour-scheme changes only (no setState on mount).
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    function onSystemChange(e: MediaQueryListEvent) {
      setSystemDark(e.matches);
    }
    mq.addEventListener("change", onSystemChange);
    return () => mq.removeEventListener("change", onSystemChange);
  }, []);

  // Keep <html data-theme> in sync with the resolved value.
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      resolveTheme(preference, systemDark),
    );
  }, [preference, systemDark]);

  const setPreference = useCallback((p: ThemePreference) => {
    setPreferenceState(p);
    localStorage.setItem(THEME_KEY, p);
  }, []);

  const resolved = resolveTheme(preference, systemDark);

  return (
    <ThemeContext.Provider value={{ preference, resolved, setPreference }}>
      {children}
    </ThemeContext.Provider>
  );
}
