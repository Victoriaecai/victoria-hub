import './Ornament.css';

/*
 * Parisian scrollwork flourish: on each side, two interlacing S-scrolls that curl into
 * spirals, a fine tendril and a dot, mirrored around a small central sparkle.
 */
const SIDE = [
  // upper scroll, curling down into a spiral
  'M3,-1.5 C10,-10 23,-13.5 32,-8 C39,-3.5 38.5,6 31.5,7.5 C26.5,8.5 24,4 27,2 C29,0.8 31.5,2 30.5,4',
  // lower, longer scroll, curling up into a spiral
  'M3,1.5 C14,9.5 33,12 47,4.5 C55,0 56.5,-9 50,-11.5 C45,-13.5 41.5,-8.5 44.5,-6.2 C46.5,-4.8 48.6,-6 47.6,-8',
  // fine tendril flicking outward
  'M38,8.6 C45,12.5 53,12.2 59,7.6',
];

function Ornament({ className = '' }: { className?: string }) {
  return (
    <svg className={`ornament ${className}`} viewBox="-66 -16 132 32" aria-hidden="true">
      {[1, -1].map((dir) => (
        <g key={dir} transform={`scale(${dir} 1)`}>
          {SIDE.map((d, i) => (
            <path key={i} d={d} className={i === 2 ? 'thin' : undefined} />
          ))}
          <circle cx="62" cy="6" r="1" />
          <circle cx="57" cy="-4" r="0.7" />
        </g>
      ))}
      {/* central sparkle */}
      <path className="center" d="M0,-4 Q0.5,-0.5 4,0 Q0.5,0.5 0,4 Q-0.5,0.5 -4,0 Q-0.5,-0.5 0,-4Z" />
    </svg>
  );
}

export default Ornament;
