import { createContext, useContext } from 'react';

/** blossom = warm sunset (default); night = the moonlit blue palette. */
export type SiteTheme = 'blossom' | 'night';

const KEY = 'vc-theme';

/** Chosen theme: ?palette=night|blossom in the URL, else the visitor's saved choice, else blossom. */
export function initialTheme(): SiteTheme {
  if (typeof window === 'undefined') return 'blossom';
  const fromUrl = new URLSearchParams(window.location.search).get('palette');
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // storage unavailable
  }
  const theme: SiteTheme = (fromUrl ?? saved) === 'night' ? 'night' : 'blossom';
  applyTheme(theme);
  return theme;
}

/** Sets data-theme on <html> (drives the CSS colour variables) and remembers the choice. */
export function applyTheme(theme: SiteTheme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // storage unavailable: the choice just won't be remembered
  }
}

export const ThemeContext = createContext<{ theme: SiteTheme; toggle: () => void }>({
  theme: 'blossom',
  toggle: () => {},
});

export const useSiteTheme = () => useContext(ThemeContext);
