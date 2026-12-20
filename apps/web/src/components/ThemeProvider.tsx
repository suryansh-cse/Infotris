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
  type ThemePreference,
} from "@/lib/theme";

type ThemeContextValue = {
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  preference: "dark",
  setPreference: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

// "resolved" alias — with only two explicit modes, preference IS the resolved value.
export function useResolvedTheme(): ThemePreference {
  return useTheme().preference;
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  // Lazy initialiser — reads localStorage once, defaults to "dark" (Obsidian).
  const [preference, setPreferenceState] = useState<ThemePreference>(
    () => readStoredPreference(),
  );

  // Keep <html data-theme> in sync.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", preference);
  }, [preference]);

  const setPreference = useCallback((p: ThemePreference) => {
    setPreferenceState(p);
    localStorage.setItem(THEME_KEY, p);
  }, []);

  return (
    <ThemeContext.Provider value={{ preference, setPreference }}>
      {children}
    </ThemeContext.Provider>
  );
}
