import { useCallback, useEffect, useState } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import './Layout.css';
import Navbar from '../Navbar/Navbar.tsx';
import { WaterBackground } from '../Water/Water.tsx';
import Intro from '../Intro/Intro.tsx';
import { IntroDoneContext, markIntroSeen, shouldPlayIntro } from '../Intro/intro-context.ts';
import { ThemeContext, applyTheme, initialTheme, type SiteTheme } from '../Theme/theme.ts';

function Layout() {
  const location = useLocation();
  const outlet = useOutlet();

  // Day (blossom) / night mode, remembered between visits
  const [theme, setTheme] = useState<SiteTheme>(initialTheme);
  const toggleTheme = useCallback(() => setTheme((t) => (t === 'night' ? 'blossom' : 'night')), []);
  useEffect(() => applyTheme(theme), [theme]);

  // Opening cutscene: plays once per session; the page reveals itself when it ends
  const [playIntro] = useState(shouldPlayIntro);
  const [revealed, setRevealed] = useState(!playIntro); // page content fades in
  const [introDone, setIntroDone] = useState(!playIntro); // overlay removed
  const revealPage = useCallback(() => setRevealed(true), []);
  const finishIntro = useCallback(() => setIntroDone(true), []);
  useEffect(() => {
    if (playIntro) markIntroSeen();
  }, [playIntro]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <ThemeContext.Provider value={{ theme, toggle: toggleTheme }}>
    <IntroDoneContext.Provider value={revealed}>
      <div className="app">
        <WaterBackground />
        <Navbar />
        <AnimatePresence mode="wait">
          <motion.main
            key={location.pathname}
            className="page"
            initial={{ opacity: 0, filter: 'blur(8px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(8px)' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {outlet}
          </motion.main>
        </AnimatePresence>
        <footer className="footer">
          <div className="footer-inner">
            <span>© {new Date().getFullYear()} Victoria Cai</span>
            <div className="footer-links">
              <a href="https://github.com/victoriaecai" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="https://linkedin.com/in/victoriacai-" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href="https://instagram.com/vera_phina" target="_blank" rel="noopener noreferrer">Instagram</a>
            </div>
          </div>
        </footer>
      </div>
      {!introDone && <Intro onReveal={revealPage} onDone={finishIntro} />}
    </IntroDoneContext.Provider>
    </ThemeContext.Provider>
  );
}

export default Layout;
