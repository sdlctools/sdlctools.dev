import { createContext, useContext } from "react";

import { DEFAULT_THEME_ID, isThemeId } from "../design-system/themes";

/**
 * **The reader's theme choice** — a preference, so it lives in `localStorage`
 * beside the colour mode and the language. `AppThemeWithLang` owns it;
 * Settings → Appearance changes it through {@link useThemeChoice}.
 */
export const THEME_STORAGE_KEY = "sdlctools.theme";

/**
 * The stored choice, or the default theme's id — for a stored id that names
 * no registered theme (an older build's, a hand-edited one), for none at all,
 * and where storage cannot be read.
 */
export const readStoredThemeId = (): string => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeId(stored) ? stored : DEFAULT_THEME_ID;
  } catch {
    return DEFAULT_THEME_ID;
  }
};

/** Keeps the choice for the next visit; a storage that refuses it only forgets it. */
export const storeThemeId = (id: string): void => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, id);
  } catch {
    // Private mode or a full quota: the choice still applies to this visit.
  }
};

export type ThemeChoice = {
  /** The registered theme in use. */
  themeId: string;
  /** Switches the theme at once and keeps the choice; an unknown id is ignored. */
  setThemeId: (id: string) => void;
};

export const ThemeChoiceContext = createContext<ThemeChoice>({
  themeId: DEFAULT_THEME_ID,
  setThemeId: () => {},
});

/** The theme in use and how to change it. */
export const useThemeChoice = (): ThemeChoice => useContext(ThemeChoiceContext);

/**
 * **The colour mode a first visit opens in**: dark — the brand's look, after
 * Linear and Vercel. The reader's own choice (the header's switch, Settings →
 * Appearance) is kept by MUI and wins after. The static pages' head script
 * reads the same value (`src/entry-server.tsx`), so a page is dark before its
 * first paint.
 */
export const DEFAULT_COLOR_MODE = "dark" as const;
