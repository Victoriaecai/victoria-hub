import { createContext, useContext } from 'react';

/** True once the opening cutscene has finished (or was skipped), so the page can reveal itself. */
export const IntroDoneContext = createContext(true);

export const useIntroDone = () => useContext(IntroDoneContext);

const KEY = 'vc-intro-seen';

/** The cutscene plays once per browser session and never for reduced-motion users. */
export function shouldPlayIntro() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(KEY, '1');
  } catch {
    // storage unavailable (private mode etc.): the intro simply plays again next time
  }
}
