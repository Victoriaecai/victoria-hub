import { useEffect, useMemo, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useSiteTheme } from '../Theme/theme.ts';
import './HeroScene.css';

/*
 * An original night landscape: glowing moon, painted mountains in iridescent bands, ribbon
 * clouds, cloud curls, drifting mist, cranes, stars and floating lanterns that shy away from the
 * cursor, with the last warmth of a sunset glowing along the horizon.
 *
 * Performance: every moving layer is its own element, moved only with CSS/GPU transforms or
 * opacity, so the browser never has to re-draw the vector art while animating. All animation
 * pauses when the hero is scrolled out of view.
 */

const W = 1440;
const H = 900;
const VIEW = `0 0 ${W} ${H}`;

/* ------------------------------------------------------------------ */
/* Shapes                                                              */
/* ------------------------------------------------------------------ */

/** Small seeded PRNG so the scene is identical on every render. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth curve through points (Catmull-Rom converted to cubic Béziers). */
function smooth(pts: [number, number][]) {
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d +=
      `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ` +
      `${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}

/**
 * Painted mountain silhouette: a main rounded dome plus two or three lower rounded shoulders,
 * so the outline has the notches, ledges and swelling curves of a painted peak rather than a
 * single smooth bump. lean shifts the summit left/right as a fraction of width.
 */
function peak(x: number, base: number, w: number, h: number, lean = 0, seed = 1) {
  const r = rng(seed);
  const summit = x + lean * w;
  const lobes = [{ c: summit, hw: w * 0.42, h }];
  const shoulders = 2 + Math.floor(r() * 2);
  let side = r() < 0.5 ? -1 : 1;
  for (let i = 0; i < shoulders; i++) {
    const near = i < 2;
    lobes.push({
      c: summit + side * w * (near ? 0.16 + r() * 0.12 : 0.3 + r() * 0.1),
      hw: w * (near ? 0.26 + r() * 0.08 : 0.18 + r() * 0.06),
      h: h * (near ? 0.62 + r() * 0.2 : 0.38 + r() * 0.15),
    });
    side = -side;
  }
  const left = Math.min(...lobes.map((l) => l.c - l.hw));
  const right = Math.max(...lobes.map((l) => l.c + l.hw));

  const N = 56;
  const pts: [number, number][] = [[left, base]];
  for (let i = 1; i < N; i++) {
    const px = left + ((right - left) * i) / N;
    let height = 0;
    for (const l of lobes) {
      const d = (px - l.c) / l.hw;
      // semi-elliptical dome: steep sides, rounded crown
      if (Math.abs(d) < 1) height = Math.max(height, l.h * Math.pow(1 - d * d, 0.55));
    }
    pts.push([px, base - height]);
  }
  pts.push([right, base]);
  return `${smooth(pts)}Z`;
}

interface Mountain {
  x: number;
  base: number;
  w: number;
  h: number;
  lean?: number;
}

/*
 * Band colours, outside → in. Night: one cohesive jade/seafoam family stepping lighter towards
 * the core, with one darker, warm-toned band part-way in so the layers read as painted bands
 * rather than a smooth gradient. Blossom: warm dusty-rose and peach in the distance, deep teal
 * up close. Far mountains are hazier, near ones deeper.
 */
type Theme = 'night' | 'blossom';

const PALETTES: Record<Theme, Record<'far' | 'mid' | 'near', string[]>> = {
  night: {
    far: ['#5d8885', '#6f9893', '#8ea78f', '#9fbfb6', '#7c8a80', '#a6c7bd', '#bdd7cd', '#cfe3da'],
    mid: ['#2f5d5c', '#3d6f6c', '#5e826a', '#64958f', '#7aa9a1', '#4e5c55', '#86b2a9', '#a2c9bf', '#b6d6cc', '#c8e1d7'],
    near: ['#1d3c3e', '#25484a', '#3a5847', '#3a6363', '#477170', '#323f3a', '#4b7775', '#5c8a86', '#6a9892', '#78a59e', '#86b1aa'],
  },
  blossom: {
    far: ['#b98a7c', '#c99a86', '#d6ab93', '#e2bda1', '#a47d73', '#e9c8ad', '#f0d5bc', '#f5e1cb'],
    mid: ['#5e5555', '#7a6662', '#94786e', '#ab8a7a', '#c29c88', '#6f5d5a', '#d3ad95', '#ddbca2', '#e6cab0', '#eed6be'],
    near: ['#16282a', '#1d3335', '#25403f', '#2e4c4a', '#385855', '#2a2c2b', '#436461', '#4e706b', '#5a7c76', '#678880', '#74948b'],
  },
};


/** Even bands, with a slightly wider teal outer edge. */
function bandScales(palette: string[]) {
  const weights = palette.map((_, i) => (i === 0 ? 1.6 : 1));
  const total = weights.reduce((a, b) => a + b, 0);
  let used = 0;
  return weights.map((w) => {
    const s = 1 - (used / total) * 0.84;
    used += w;
    return s;
  });
}

/** Mix a hex colour towards another (t = 0..1). */
function mix(hex: string, to: string, t: number) {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const ch = (shift: number) => Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t);
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

/**
 * A range of painted mountains. Each band is a shrinking copy of the silhouette with its own
 * soft diagonal gradient (moonlit upper-right, deep lower-left), and every summit gets a
 * faint rim of moonlight, so the bands read as brushed colour rather than flat fills.
 */
function Range({ id, peaks, palette }: { id: string; peaks: Mountain[]; palette: string[] }) {
  const scales = bandScales(palette);
  const shapes = useMemo(
    () => peaks.map((m, i) => peak(m.x, m.base, m.w, m.h, m.lean, i * 31 + id.length * 7)),
    [peaks, id]
  );
  return (
    <>
      <defs>
        {palette.map((c, b) => (
          <linearGradient key={b} id={`${id}-${b}`} x1="0.85" y1="0" x2="0.15" y2="1">
            <stop offset="0%" stopColor={mix(c, '#fff6e6', 0.28)} />
            <stop offset="45%" stopColor={c} />
            <stop offset="100%" stopColor={mix(c, '#071419', 0.45)} />
          </linearGradient>
        ))}
        <radialGradient id={`${id}-rim`} cx="0.62" cy="0.04" r="0.55">
          <stop offset="0%" stopColor="#fff3dc" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#fff3dc" stopOpacity="0" />
        </radialGradient>
      </defs>
      {peaks.map((m, i) => {
        const d = shapes[i];
        return (
          <g key={i}>
            {palette.map((_, b) => (
              <path
                key={b}
                d={d}
                fill={`url(#${id}-${b})`}
                className="band"
                transform={b ? `translate(${m.x} ${m.base}) scale(${scales[b]}) translate(${-m.x} ${-m.base})` : undefined}
              />
            ))}
            <path d={d} fill={`url(#${id}-rim)`} />
            <path d={d} fill="url(#mtn-shade)" />
          </g>
        );
      })}
    </>
  );
}

/** Wavy mist band across a 2×-wide canvas so it can drift sideways forever. */
function mistPath(y: number, amp: number, waves: number) {
  const k = (Math.PI * 2 * waves) / W;
  let d = `M0,${H + 40}`;
  for (let x = 0; x <= W * 2; x += 24) {
    d += `L${x},${(y + Math.sin(x * k) * amp + Math.sin(x * k * 2) * amp * 0.3).toFixed(1)}`;
  }
  return `${d}L${W * 2},${H + 40}Z`;
}

/* ------------------------------------------------------------------ */
/* Wind                                                                */
/* ------------------------------------------------------------------ */

type Pt = [number, number];

interface Wisp {
  points: Pt[]; // the path it sweeps along
  thick: number; // thickness at its fullest
  phase?: number;
}

/** Points along a smooth Catmull-Rom curve through the given control points. */
function sampleCurve(pts: Pt[], perSegment = 28) {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    for (let j = 0; j < perSegment; j++) {
      const t = j / perSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      const c = (a: number, b: number, cc: number, d: number) =>
        0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
      out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/**
 * A smoke ribbon, like painted smoke: an evenly thick, smooth-edged band that flows along big
 * S-curves and ends in a hook. A lighter band along its upper side makes it read as a folded
 * ribbon, and it fades out at both ends so it dissolves into the sky.
 */
function windShape({ points, thick, phase = 0 }: Wisp) {
  const c = sampleCurve(points);
  const n = c.length;
  // position along the ribbon by actual distance, so short curvy hooks don't skew the shape
  const dist = [0];
  for (let i = 1; i < n; i++) dist.push(dist[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const total = dist[n - 1] || 1;
  const width = (i: number) => {
    const u = dist[i] / total;
    // fullest through the middle, thin at both ends, with a gentle swell and pinch along the way
    return thick * Math.pow(Math.sin(Math.PI * u), 1.3) * (0.62 + 0.38 * (0.5 + 0.5 * Math.sin(Math.PI * 2 * 2 * u + phase)));
  };
  const offset = (i: number, fr: number): Pt => {
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(n - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const d = (fr * width(i)) / 2;
    return [c[i][0] + nx * d, c[i][1] + ny * d];
  };
  const band = (from: number, to: number) => {
    const edgeA: Pt[] = [];
    const edgeB: Pt[] = [];
    for (let i = 0; i < n; i++) {
      edgeA.push(offset(i, from));
      edgeB.push(offset(i, to));
    }
    return `${smooth(edgeA)}L${smooth(edgeB.reverse()).slice(1)}Z`;
  };
  return {
    body: band(-1, 1),
    sheen: band(-1, -0.15), // lighter upper fold
    line: smooth(c.slice(6, -6).map((_, k) => offset(k + 6, 0.38))),
    start: points[0],
    end: points[points.length - 1],
  };
}

function Wind({ id, wisps }: { id: string; wisps: Wisp[] }) {
  return (
    <>
      {wisps.map((w, i) => {
        const { body, sheen, line, start, end } = windShape(w);
        const gid = `${id}-${i}`;
        const fade = (cls: string, peak: number) => (
          <linearGradient
            id={`${gid}-${cls}`}
            gradientUnits="userSpaceOnUse"
            x1={start[0]}
            y1={start[1]}
            x2={end[0]}
            y2={end[1]}
          >
            <stop offset="0" className={`wind-stop ${cls}`} stopOpacity="0" />
            <stop offset="0.15" className={`wind-stop ${cls}`} stopOpacity={peak * 0.85} />
            <stop offset="0.5" className={`wind-stop ${cls}`} stopOpacity={peak} />
            <stop offset="0.85" className={`wind-stop ${cls}`} stopOpacity={peak * 0.85} />
            <stop offset="1" className={`wind-stop ${cls}`} stopOpacity="0" />
          </linearGradient>
        );
        return (
          <g key={i}>
            {/* fades in and out along its own direction so both ends dissolve */}
            <defs>
              {fade('base', 0.62)}
              {fade('sheen', 0.55)}
              {fade('line', 0.7)}
            </defs>
            <path d={body} fill={`url(#${gid}-base)`} />
            <path d={sheen} fill={`url(#${gid}-sheen)`} />
            <path d={line} stroke={`url(#${gid}-line)`} className="wind-line" />
          </g>
        );
      })}
    </>
  );
}

/* Falling blossom petals (blossom palette only) */
const petals = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 9) % 100,
  size: 8 + ((i * 5) % 7),
  dur: 11 + ((i * 3) % 8),
  delay: -((i * 2.3) % 16),
  drift: 60 + ((i * 29) % 120),
}));

/* ------------------------------------------------------------------ */
/* Stars, crane, lanterns                                              */
/* ------------------------------------------------------------------ */

const starField = (() => {
  const r = rng(7);
  return Array.from({ length: 140 }, () => ({
    x: r() * W,
    y: r() * H * 0.72,
    r: 0.3 + r() * r() * 1.1,
    o: 0.3 + r() * 0.6,
  }));
})();

const sparkles = [
  { left: 24, top: 9, size: 9, delay: 0 },
  { left: 52, top: 6, size: 7, delay: -1.6 },
  { left: 70, top: 18, size: 10, delay: -3.1 },
  { left: 12, top: 36, size: 6, delay: -2.2 },
  { left: 36, top: 26, size: 6, delay: -4 },
  { left: 92, top: 12, size: 8, delay: -0.8 },
];

/** A crane in flight, facing right. Wings flap from the shoulder via CSS. */
function Crane() {
  return (
    <svg className="crane" viewBox="0 0 112 44" aria-hidden="true">
      <path className="wing far" d="M50,22 C54,12 62,5 74,1.5 C77,0.8 78.5,2 76.5,4.5 C71,10.5 67,16 64,22 Z" />
      <path className="legs" d="M34,24.6 L4,27.5 M34,25.6 L6,30" />
      <path
        className="crane-body"
        d="M28,24 C38,20 56,20 66,22 C72,23 78,21 84,17 C88,14.5 92,13.6 96,14.3 L110,15 L96,16.4 C93,16.8 90,18.6 86,21.6 C80,26.2 72,27.4 64,27.4 C53,28.2 39,27.4 28,24 Z"
      />
      <path className="tail" d="M28,24 C22,22.5 16,23 11,25.5 C17,25.6 22,26.4 28,26 Z" />
      <circle className="crown" cx="94.6" cy="14.2" r="1.5" />
      <path className="wing near" d="M46,23 C50,11 60,3 75,0 C79,-0.6 80.5,1 78,4 C71,11 66,17 63,24 Z" />
    </svg>
  );
}

const lanterns = [
  { left: 8, top: 22, size: 16, dur: 11, delay: 0, depth: 1 },
  { left: 18, top: 48, size: 10, dur: 13, delay: -4, depth: 2 },
  { left: 31, top: 14, size: 8, dur: 15, delay: -7, depth: 3 },
  { left: 46, top: 66, size: 22, dur: 12, delay: -2, depth: 0 },
  { left: 57, top: 20, size: 9, dur: 14, delay: -9, depth: 3 },
  { left: 63, top: 52, size: 13, dur: 10, delay: -5, depth: 2 },
  { left: 88, top: 30, size: 18, dur: 12, delay: -3, depth: 1 },
  { left: 94, top: 62, size: 26, dur: 13, delay: -8, depth: 0 },
  { left: 77, top: 10, size: 7, dur: 16, delay: -11, depth: 3 },
  { left: 40, top: 34, size: 7, dur: 15, delay: -6, depth: 3 },
];

const dust = Array.from({ length: 36 }, (_, i) => ({
  left: `${((i * 211.7) % W) / (W / 100)}%`,
  top: `${((i * 97.3) % (H * 0.6)) / (H / 100)}%`,
  size: 1.5 + ((i * 7) % 5) * 0.5,
  delay: `${-((i * 1.37) % 6)}s`,
}));

const FAR_PEAKS: Mountain[] = [
  { x: 300, base: 1100, w: 300, h: 470, lean: 0.08 },
  { x: 600, base: 1100, w: 280, h: 520, lean: -0.1 },
  { x: 830, base: 1100, w: 260, h: 610, lean: 0.12 },
  { x: 1250, base: 1100, w: 300, h: 640, lean: -0.08 },
  { x: 1440, base: 1100, w: 260, h: 560 },
];
const MID_PEAKS: Mountain[] = [
  { x: 130, base: 1100, w: 380, h: 420, lean: 0.12 },
  { x: 690, base: 1100, w: 320, h: 380, lean: -0.08 },
  { x: 990, base: 1100, w: 270, h: 640, lean: -0.06 },
  { x: 1190, base: 1100, w: 330, h: 800, lean: 0.06 },
  { x: 1410, base: 1100, w: 290, h: 620, lean: -0.1 },
];
const NEAR_PEAKS: Mountain[] = [
  { x: -30, base: 1100, w: 380, h: 500, lean: 0.15 },
  { x: 1490, base: 1100, w: 420, h: 660, lean: -0.15 },
];

/* Two close contour rings, centred on the moon */
const MOON_RINGS = [128, 108];

const REACH = 170; // px: how close the cursor must be to move a lantern

/* ------------------------------------------------------------------ */

function HeroScene() {
  const theme: Theme = useSiteTheme().theme;
  const palettes = PALETTES[theme];
  const reduce = useReducedMotion();
  const sceneRef = useRef<HTMLDivElement>(null);
  const lanternRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const { scrollY } = useScroll();
  const k = reduce ? 0 : 1;
  const yMoon = useTransform(scrollY, [0, 900], [0, 380 * k]);
  const yFar = useTransform(scrollY, [0, 900], [0, 300 * k]);
  const yMid = useTransform(scrollY, [0, 900], [0, 180 * k]);
  const yNear = useTransform(scrollY, [0, 900], [0, 60 * k]);

  // Pause every CSS animation in the scene while it's off-screen
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => el.classList.toggle('paused', !entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Lanterns drift away from the cursor and glow brighter as it nears
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || reduce) return;
    let raf = 0;
    let pointer: { x: number; y: number } | null = null;

    const update = () => {
      raf = 0;
      const rect = scene.getBoundingClientRect();
      lanternRefs.current.forEach((el) => {
        if (!el) return;
        // offsetLeft/Top ignore transforms, so the push never feeds back into itself
        const cx = rect.left + el.offsetLeft + el.offsetWidth / 2;
        const cy = rect.top + el.offsetTop + el.offsetHeight / 2;
        let tx = 0;
        let ty = 0;
        let near = 0;
        if (pointer) {
          const dx = cx - pointer.x;
          const dy = cy - pointer.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < REACH) {
            near = 1 - dist / REACH;
            const push = near * near * 60;
            tx = (dx / dist) * push;
            ty = (dy / dist) * push;
          }
        }
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        el.style.setProperty('--near', near.toFixed(2));
      });
    };

    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onLeave = () => {
      pointer = null;
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [reduce]);

  return (
    <div className={`scene theme-${theme}`} ref={sceneRef} aria-hidden="true">
      {/* Shared gradients (referenced by id from the layer SVGs) */}
      <svg className="scene-defs">
        <defs>
          <linearGradient id="mtn-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06141a" stopOpacity="0" />
            <stop offset="55%" stopColor="#06141a" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#06141a" stopOpacity="0.7" />
          </linearGradient>
          {/* mist colours come from CSS variables so they follow day / night */}
          <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className="mist-hi" stopOpacity="0" />
            <stop offset="30%" className="mist-hi" stopOpacity="0.55" />
            <stop offset="100%" className="mist-lo" stopOpacity="0.95" />
          </linearGradient>
          {/* the front mist dissolves into the page colour below the hero */}
          <linearGradient id="mist-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className="front-hi" stopOpacity="0" />
            <stop offset="30%" className="front-hi" stopOpacity="0.6" />
            <stop offset="100%" className="front-lo" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="mist-tint" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" className="tint-a" stopOpacity="0.5" />
            <stop offset="50%" className="tint-b" stopOpacity="0.45" />
            <stop offset="100%" className="tint-c" stopOpacity="0.5" />
          </linearGradient>
          <radialGradient id="moon-halo-warm">
            <stop offset="0%" stopColor="#ffe9c4" stopOpacity="0.9" />
            <stop offset="25%" stopColor="#ffc98e" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#f3a07a" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#f3a07a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="moon-face-warm" cx="44%" cy="40%">
            <stop offset="0%" stopColor="#fffaf0" />
            <stop offset="55%" stopColor="#ffe6bf" />
            <stop offset="100%" stopColor="#f7c08d" />
          </radialGradient>
          <radialGradient id="moon-halo">
            <stop offset="0%" stopColor="#fffbef" stopOpacity="0.85" />
            <stop offset="22%" stopColor="#fff4dc" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#f3e6cf" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#f3e6cf" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="moon-face" cx="44%" cy="40%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#fff8ea" />
            <stop offset="100%" stopColor="#f6e6c8" />
          </radialGradient>
        </defs>
      </svg>

      {/* Night sky, with the last of the sunset glowing along the horizon */}
      <div className="sky" />
      <div className="horizon-glow" />

      {/* Tiny static star field (drawn once, never animated) */}
      <svg className="stars" viewBox={VIEW} preserveAspectRatio="xMidYMid slice">
        {starField.map((p, i) => (
          <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={p.r.toFixed(2)} opacity={p.o.toFixed(2)} />
        ))}
      </svg>

      {sparkles.map((p, i) => (
        <span
          key={i}
          className="sparkle"
          style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size, animationDelay: `${p.delay}s` }}
        />
      ))}

      <motion.div className="layer" style={{ y: yMoon }}>
        <div className="sway slow">
          <svg viewBox={VIEW} preserveAspectRatio="xMidYMid slice">
            <Wind
              id="wind-sky"
              wisps={[
                {
                  points: [[720, 215], [880, 152], [1010, 192], [1150, 132], [1300, 168], [1420, 122], [1462, 150], [1442, 180]],
                  thick: 32,
                  phase: 0.6,
                },
                { points: [[-40, 232], [90, 172], [205, 206], [320, 152], [398, 168], [418, 198], [394, 214]], thick: 22, phase: 2 },
              ]}
            />
          </svg>
        </div>
      </motion.div>

      {/* Cranes gliding across the sky */}
      <div className="flight near">
        <div className="bob">
          <Crane />
        </div>
      </div>
      <div className="flight far">
        <div className="bob">
          <Crane />
        </div>
      </div>

      <div className="dust">
        {dust.map((p, i) => (
          <span
            key={i}
            style={{ left: p.left, top: p.top, width: p.size, height: p.size, animationDelay: p.delay }}
          />
        ))}
      </div>

      <motion.div className="layer" style={{ y: yMoon }}>
        <svg viewBox={VIEW} preserveAspectRatio="xMidYMid slice">
          <g transform="translate(1040 300)">
            <circle r="420" fill="url(#moon-halo)" className="moon-halo" />
            <circle r="150" fill="url(#moon-face)" className="moon-disc" />
            {/* Painted contour rings inside the moon, echoing the lines in the mountains */}
            <g className="moon-rings">
              {MOON_RINGS.map((r, i) => (
                <circle key={r} r={r} className={`ring-${i}`} />
              ))}
            </g>
          </g>
        </svg>
        <div className="sway">
          <svg viewBox={VIEW} preserveAspectRatio="xMidYMid slice">
            <Wind
              id="wind-moon"
              wisps={[
                { points: [[780, 505], [930, 455], [1070, 482], [1190, 428], [1260, 440], [1282, 468], [1258, 484]], thick: 34, phase: 3.6 },
              ]}
            />
          </svg>
        </div>
      </motion.div>

      <motion.div className="layer far" style={{ y: yFar }}>
        <svg viewBox={VIEW} preserveAspectRatio="xMidYMid slice">
          <Range id="far" palette={palettes.far} peaks={FAR_PEAKS} />
        </svg>
      </motion.div>

      <motion.div className="layer" style={{ y: yFar }}>
        <div className="sway fast">
          <svg viewBox={VIEW} preserveAspectRatio="xMidYMid slice">
            <Wind
              id="wind-low"
              wisps={[
                {
                  points: [[-120, 730], [180, 688], [440, 618], [690, 606], [900, 536], [1100, 566], [1310, 488], [1540, 470]],
                  thick: 70,
                  phase: 1.1,
                },
              ]}
            />
          </svg>
        </div>
      </motion.div>

      <div className="mist-layer slow">
        <svg viewBox={`0 0 ${W * 2} ${H}`} preserveAspectRatio="none">
          <path d={mistPath(690, 18, 3)} fill="url(#mist-tint)" opacity="0.6" />
        </svg>
      </div>

      <motion.div className="layer" style={{ y: yMid }}>
        <svg viewBox={VIEW} preserveAspectRatio="xMidYMid slice">
          <Range id="mid" palette={palettes.mid} peaks={MID_PEAKS} />
        </svg>
      </motion.div>

      <div className="mist-layer">
        <svg viewBox={`0 0 ${W * 2} ${H}`} preserveAspectRatio="none">
          <path d={mistPath(750, 22, 2)} fill="url(#mist)" opacity="0.55" />
        </svg>
      </div>

      <motion.div className="layer" style={{ y: yNear }}>
        <svg viewBox={VIEW} preserveAspectRatio="xMidYMid slice">
          <Range id="near" palette={palettes.near} peaks={NEAR_PEAKS} />
        </svg>
      </motion.div>

      <div className="mist-layer fast">
        <svg viewBox={`0 0 ${W * 2} ${H}`} preserveAspectRatio="none">
          <path d={mistPath(805, 16, 4)} fill="url(#mist-front)" />
        </svg>
      </div>

      {theme === 'blossom' && (
        <div className="petals">
          {petals.map((p, i) => (
            <span
              key={i}
              className="petal"
              style={
                {
                  left: `${p.left}%`,
                  width: p.size,
                  height: p.size * 0.75,
                  animationDuration: `${p.dur}s`,
                  animationDelay: `${p.delay}s`,
                  '--drift': `${p.drift}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {lanterns.map((l, i) => (
        <span
          key={i}
          ref={(el) => {
            lanternRefs.current[i] = el;
          }}
          className={`lantern-wrap depth-${l.depth}`}
          style={{ left: `${l.left}%`, top: `${l.top}%`, width: l.size, height: l.size * 1.3 }}
        >
          <span className="lantern" style={{ animationDuration: `${l.dur}s`, animationDelay: `${l.delay}s` }} />
        </span>
      ))}
    </div>
  );
}

export default HeroScene;
