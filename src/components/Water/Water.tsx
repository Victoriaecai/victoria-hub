import { useEffect, useRef } from 'react';
import './Water.css';

/*
 * The background is one WebGL canvas: a fragment shader paints the ivory/sand gradient,
 * soft colour washes and bundles of flowing gold and sea-glass lines with a travelling glint.
 * If WebGL isn't available the CSS gradient on .water shows instead.
 */

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uBgTop;
uniform vec3 uBgBottom;
uniform vec3 uWashA;
uniform vec3 uWashB;
uniform vec3 uGold;
uniform vec3 uSea;

// Coverage (0..1) of one flowing line at pixel p.
float flowLine(vec2 p, float base, float amp1, float amp2, float phase) {
  float x = p.x / uRes.x;
  float k1 = 4.2, k2 = 1.7;
  float y = base
    + sin(x * k1 + uTime * 0.22 + phase) * amp1
    + sin(x * k2 - uTime * 0.13 + phase * 0.6) * amp2;
  float dy = (cos(x * k1 + uTime * 0.22 + phase) * amp1 * k1
            + cos(x * k2 - uTime * 0.13 + phase * 0.6) * amp2 * k2) / uRes.x;
  float d = abs(p.y - y) / sqrt(1.0 + dy * dy);
  return 1.0 - smoothstep(0.35, 1.25, d);
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  float H = uRes.y;
  float x = p.x / uRes.x;

  vec3 col = mix(uBgTop, uBgBottom, smoothstep(0.25, 1.1, p.y / H));

  // Soft drifting washes of lagoon and coral
  vec2 c1 = vec2(0.08 + 0.04 * sin(uTime * 0.05), 0.62 + 0.05 * cos(uTime * 0.04)) * uRes;
  vec2 c2 = vec2(0.92 + 0.03 * cos(uTime * 0.045), 0.12 + 0.04 * sin(uTime * 0.05)) * uRes;
  float r = max(uRes.x, uRes.y);
  col = mix(col, uWashA, 0.30 * exp(-pow(length(p - c1) / (0.38 * r), 2.0)));
  col = mix(col, uWashB, 0.26 * exp(-pow(length(p - c2) / (0.34 * r), 2.0)));

  vec3 gold = uGold;
  vec3 sea  = uSea;

  // Main ribbon: a bundle of parallel lines sweeping across the bottom
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float base = H * (0.865 - 0.11 * x + fi * 0.017);
    float a = flowLine(p, base, H * 0.03, H * 0.045, fi * 0.16);
    float glint = exp(-pow((fract(x * 0.6 - uTime * 0.045 + fi * 0.015) - 0.5) * 9.0, 2.0));
    vec3 lc = mod(fi, 3.0) == 1.0 ? sea : gold;
    float strength = (0.22 + 0.18 * sin(fi * 1.3)) + glint * 0.4;
    col = mix(col, mix(lc, vec3(1.0, 0.96, 0.86), glint * 0.6), a * strength);
  }

  // Secondary, finer ribbon in the upper right
  float fadeIn = smoothstep(0.45, 0.85, x);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float base = H * (0.17 + 0.06 * x + fi * 0.014);
    float a = flowLine(p, base, H * 0.02, H * 0.03, 2.4 + fi * 0.2);
    col = mix(col, gold, a * fadeIn * 0.32);
  }

  gl_FragColor = vec4(col, 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) ?? 'shader compile failed');
  }
  return s;
}

export function WaterBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl', { antialias: false, alpha: false });
    if (!canvas || !gl) return;

    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link failed');
    } catch (err) {
      console.warn('Water shader unavailable, using CSS fallback.', err);
      return;
    }
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'uRes');
    const uTime = gl.getUniformLocation(program, 'uTime');

    // Day (ivory/sand, gold & sea-glass lines) and night (deep blue, moonlit lines) colours
    const PALETTES = {
      blossom: {
        uBgTop: [0.984, 0.969, 0.941],
        uBgBottom: [0.945, 0.91, 0.85],
        uWashA: [0.62, 0.79, 0.76],
        uWashB: [0.96, 0.8, 0.72],
        uGold: [0.72, 0.56, 0.31],
        uSea: [0.3, 0.53, 0.52],
      },
      night: {
        uBgTop: [0.043, 0.075, 0.11],
        uBgBottom: [0.07, 0.115, 0.15],
        uWashA: [0.12, 0.26, 0.28],
        uWashB: [0.22, 0.17, 0.24],
        uGold: [0.86, 0.72, 0.46],
        uSea: [0.48, 0.74, 0.69],
      },
    } as const;
    let needsRedraw = true;
    const applyColours = () => {
      const p = PALETTES[document.documentElement.dataset.theme === 'night' ? 'night' : 'blossom'];
      for (const [name, rgb] of Object.entries(p)) gl.uniform3f(gl.getUniformLocation(program, name), rgb[0], rgb[1], rgb[2]);
      needsRedraw = true;
    };
    applyColours();
    const themeWatcher = new MutationObserver(() => {
      applyColours();
      // with reduced motion there's no animation loop, so repaint once for the new colours
      if (reduceMotion) requestAnimationFrame(draw);
    });
    themeWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // The lines move slowly, so 30fps looks identical to 60 at half the GPU cost.
    // requestAnimationFrame also stops entirely while the tab is in the background.
    const FRAME_MS = 1000 / 30;
    let raf = 0;
    let lastDraw = -Infinity;
    const start = performance.now();
    // While the home hero fills the screen the lines are almost entirely hidden behind it,
    // so don't spend GPU time animating them until the visitor scrolls down.
    let heroCovers = false;
    const checkHero = () => {
      heroCovers = !!document.querySelector('.hero') && window.scrollY < window.innerHeight * 0.5;
      // faded fully out (not just paused) behind the hero, and gently back in on scroll
      canvas.classList.toggle('behind-hero', heroCovers);
    };
    checkHero();
    const heroTimer = window.setInterval(checkHero, 500);
    window.addEventListener('scroll', checkHero, { passive: true });

    const draw = (now: number) => {
      if ((!heroCovers || needsRedraw) && now - lastDraw >= FRAME_MS - 1) {
        needsRedraw = false;
        lastDraw = now;
        gl.uniform1f(uTime, (now - start) / 1000);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (!reduceMotion) raf = requestAnimationFrame(draw);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      if (reduceMotion) draw(performance.now());
    };

    resize();
    canvas.classList.add('ready');
    if (!reduceMotion) raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(heroTimer);
      themeWatcher.disconnect();
      window.removeEventListener('scroll', checkHero);
      window.removeEventListener('resize', resize);
      canvas.classList.remove('ready');
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div className="water" aria-hidden="true">
      <canvas ref={canvasRef} className="water-canvas" />
    </div>
  );
}
