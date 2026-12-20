// Theme preference values stored in localStorage
export type ThemePreference = "light" | "dark" | "system";

export const THEME_KEY = "infotris-theme";

/**
 * Resolve what data-theme value to apply to <html> given a stored preference
 * and the current OS preference.
 */
export function resolveTheme(
  preference: ThemePreference,
  systemDark: boolean,
): "light" | "dark" {
  if (preference === "system") return systemDark ? "dark" : "light";
  return preference;
}

/**
 * Read the stored preference, falling back to "system".
 * Safe to call in both browser and SSR contexts.
 */
export function readStoredPreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === "light" || stored === "dark" || stored === "system") {
    return stored;
  }
  return "system";
}
