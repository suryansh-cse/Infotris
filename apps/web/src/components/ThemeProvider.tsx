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
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [systemDark, setSystemDark] = useState(true);

  // On mount: read stored preference + current OS preference
  useEffect(() => {
    const stored = readStoredPreference();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setPreferenceState(stored);
    setSystemDark(mq.matches);

    function onSystemChange(e: MediaQueryListEvent) {
      setSystemDark(e.matches);
    }
    mq.addEventListener("change", onSystemChange);
    return () => mq.removeEventListener("change", onSystemChange);
  }, []);

  // Apply data-theme to <html> whenever preference or system changes
  useEffect(() => {
    const resolved = resolveTheme(preference, systemDark);
    document.documentElement.setAttribute("data-theme", resolved);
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
