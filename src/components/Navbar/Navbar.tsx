import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useIntroDone } from '../Intro/intro-context.ts';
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

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const introDone = useIntroDone();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Over the night-sky hero the nav uses light text until it gets its own background
  const onDark = pathname === '/' && !scrolled;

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
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
