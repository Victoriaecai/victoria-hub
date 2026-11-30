import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useIntroDone } from '../Intro/intro-context.ts';
import { useSiteTheme } from '../Theme/theme.ts';
import './Navbar.css';

const links = [
  { to: '/', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/gallery', label: 'Art' },
];

/** Four-point sparkle centred on (cx, cy) with radius r. */
function sparkle(cx: number, cy: number, r: number) {
  const k = r * 0.12; // how pinched the waist is (smaller = sharper points)
  return (
    `M${cx},${cy - r} Q${cx + k},${cy - k} ${cx + r},${cy} ` +
    `Q${cx + k},${cy + k} ${cx},${cy + r} Q${cx - k},${cy + k} ${cx - r},${cy} ` +
    `Q${cx - k},${cy - k} ${cx},${cy - r}Z`
  );
}

function Moon() {
  return (
    <svg className="moon" viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="moon-light" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffdf6" />
          <stop offset="50%" stopColor="#f7e6c2" />
          <stop offset="100%" stopColor="#dfbe85" />
        </linearGradient>
        <mask id="moon-cut">
          <rect x="-20" y="-20" width="72" height="72" fill="#fff" />
          <circle cx="20.5" cy="12" r="10" fill="#000" />
        </mask>
      </defs>
      {/* On hover the moon orbits into the star while shrinking (a spiral)... */}
      <g className="moon-body">
        <circle cx="15" cy="16" r="11" fill="url(#moon-light)" mask="url(#moon-cut)" />
      </g>
      {/* ...then the star moves to the centre, grows and spins */}
      <g className="star-move">
        <path className="star-spin" d={sparkle(24, 22, 3.2)} fill="url(#moon-light)" />
      </g>
      <path className="spark spark-1" d={sparkle(29, 6, 2)} />
      <path className="spark spark-2" d={sparkle(31, 25, 1.6)} />
      <path className="spark spark-3" d={sparkle(4, 27, 1.4)} />
      <path className="spark spark-4" d={sparkle(3, 7, 1.2)} />
    </svg>
  );
}

/** Sun / moon button that switches between the blossom (day) and night palettes. */
function ThemeToggle() {
  const { theme, toggle } = useSiteTheme();
  const night = theme === 'night';
  return (
    <button
      type="button"
      className={`theme-toggle ${night ? 'is-night' : ''}`}
      onClick={toggle}
      aria-label={night ? 'Switch to day mode' : 'Switch to night mode'}
      title={night ? 'Day mode' : 'Night mode'}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {/* sun: shown in night mode (click for day) */}
        <g className="tt-sun">
          <circle cx="12" cy="12" r="4.2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="2.6" x2="12" y2="5" transform={`rotate(${a} 12 12)`} />
          ))}
        </g>
        {/* moon: shown in day mode (click for night) */}
        <path className="tt-moon" d="M15.5 3.6a8.6 8.6 0 1 0 4.9 13.6A7.2 7.2 0 0 1 15.5 3.6Z" />
      </svg>
    </button>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { theme } = useSiteTheme();
  const { pathname } = useLocation();
  const introDone = useIntroDone();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Light text over the hero, and everywhere in night mode
  const onDark = theme === 'night' || (pathname === '/' && !scrolled);

  return (
    <header className={`nav ${scrolled ? 'nav-scrolled' : ''} ${onDark ? 'nav-on-dark' : ''} ${introDone ? '' : 'nav-hidden'}`}>
      <div className="nav-inner">
        <Link to="/" className="nav-logo" aria-label="Victoria Cai — home">
          <Moon />
          <span className="nav-name">Victoria Cai</span>
        </Link>
        <nav className="nav-links">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {label}
            </NavLink>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
