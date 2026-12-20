// Theme preference values stored in localStorage
export type ThemePreference = "light" | "dark";

export const THEME_KEY = "infotris-theme";

/**
 * Read the stored preference, falling back to "dark" (Obsidian).
 * Safe to call in both browser and SSR contexts.
 */
export function readStoredPreference(): ThemePreference {
  if (typeof window === "undefined") return "dark";
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return "dark";
}
