import './Lanterns.css';

/** One hanging lantern: cord, gold caps, ribbed glowing body and a tassel. */
function Lantern({ cord, scale, delay }: { cord: number; scale: number; delay: string }) {
  return (
    <div className="hanging-lantern" style={{ animationDelay: delay }}>
      <svg viewBox={`0 0 60 ${cord + 120}`} style={{ width: 60 * scale }}>
        <defs>
          <radialGradient id="hl-body" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#fff2d4" />
            <stop offset="45%" stopColor="#f9c27e" />
            <stop offset="100%" stopColor="#e2874f" />
          </radialGradient>
          <radialGradient id="hl-glow">
            <stop offset="0%" stopColor="#ffd49a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffd49a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`translate(0 ${cord})`}>
          <circle cx="30" cy="40" r="44" fill="url(#hl-glow)" />
        </g>
        {/* cord */}
        <line x1="30" y1="0" x2="30" y2={cord + 4} className="hl-cord" />
        <g transform={`translate(0 ${cord})`}>
          {/* top cap */}
          <rect x="20" y="2" width="20" height="6" rx="2" className="hl-cap" />
          {/* body */}
          <path d="M30,8 C52,8 56,24 56,40 C56,56 52,72 30,72 C8,72 4,56 4,40 C4,24 8,8 30,8 Z" fill="url(#hl-body)" />
          {/* soft ribs */}
          <path d="M30,8 L30,72 M18,10 C12,24 12,56 18,70 M42,10 C48,24 48,56 42,70" className="hl-rib" />
          {/* bottom cap + tassel */}
          <rect x="22" y="72" width="16" height="5" rx="2" className="hl-cap" />
          <path d="M30,77 L30,84 M27,84 L27,104 M30,84 L30,108 M33,84 L33,104" className="hl-tassel" />
          <circle cx="30" cy="84" r="2.4" className="hl-knot" />
        </g>
      </svg>
    </div>
  );
}

/** Small glowing crescent moon with two little sparkles, matching the logo. */
function Crescent() {
  return (
    <div className="decal-moon">
      <svg viewBox="0 0 80 80">
        <defs>
          <mask id="dm-cut">
            <rect width="80" height="80" fill="#fff" />
            <circle cx="50" cy="28" r="24" fill="#000" />
          </mask>
        </defs>
        <circle cx="36" cy="40" r="26" fill="#ebc27e" mask="url(#dm-cut)" />
        <path className="dm-spark" d="M66,52 Q66.6,55.4 70,56 Q66.6,56.6 66,60 Q65.4,56.6 62,56 Q65.4,55.4 66,52Z" />
        <path className="dm-spark late" d="M12,14 Q12.4,16.6 15,17 Q12.4,17.4 12,20 Q11.6,17.4 9,17 Q11.6,16.6 12,14Z" />
      </svg>
    </div>
  );
}

/**
 * Hanging lanterns that sway gently, for page headers.
 * `withMoon` adds a third lantern and a little crescent moon among them.
 */
function Lanterns({ withMoon = false }: { withMoon?: boolean }) {
  return (
    <div className={`lantern-decal ${withMoon ? 'with-moon' : ''}`} aria-hidden="true">
      <Lantern cord={70} scale={1} delay="0s" />
      {withMoon && <Crescent />}
      <Lantern cord={30} scale={0.78} delay="-2.2s" />
      {withMoon && <Lantern cord={96} scale={0.62} delay="-3.6s" />}
    </div>
  );
}

export default Lanterns;
