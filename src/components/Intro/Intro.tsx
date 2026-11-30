import { useEffect, useRef } from 'react';
import { useAnimate } from 'framer-motion';
import './Intro.css';

/** The cutscene lands on a warm sun (blossom palette) or cools into a pale moon (?palette=night). */
const landsOnMoon = () => new URLSearchParams(window.location.search).get('palette') === 'night';

/**
 * Opening cutscene: a dark sky, the sun rises from the horizon to the middle of the screen,
 * glows for a beat, then glides up to where the moon sits in the hero, cooling into moonlight
 * while the night lifts and the site appears underneath. Click or press any key to skip.
 *
 * The site is already rendered underneath the whole time, so there's nothing to load at the
 * end: `onReveal` fires as the night starts lifting (the page fades its content in alongside
 * the sun's glide) and `onDone` fires once the overlay is gone.
 */
function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const [scope, animate] = useAnimate();
  const revealed = useRef(false);
  const finished = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const previousOverflow = document.body.style.overflow;

    const reveal = () => {
      if (revealed.current) return;
      revealed.current = true;
      // let the visitor interact with the page as soon as it's showing
      scope.current.style.pointerEvents = 'none';
      document.body.style.overflow = previousOverflow;
      onReveal();
    };
    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      reveal();
      onDone();
    };
    const skip = () => {
      if (cancelled) return;
      cancelled = true;
      reveal();
      animate(scope.current, { opacity: 0 }, { duration: 0.4 }).then(finish);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', skip);
    scope.current.addEventListener('pointerdown', skip);
    // Safety net: never leave a visitor stuck behind the cutscene (e.g. tab backgrounded mid-way)
    const failsafe = window.setTimeout(skip, 9000);

    (async () => {
      // 1. The sun rises out of the horizon to the centre while dawn warms the sky
      await animate([
        ['.intro-dawn', { opacity: [0, 1] }, { duration: 2.4, ease: 'easeInOut', at: 0 }],
        ['.intro-sun', { y: [window.innerHeight * 0.48, 0] }, { duration: 2.3, ease: [0.25, 0.9, 0.3, 1], at: 0.15 }],
        ['.intro-rays', { opacity: [0, 1], scale: [0.5, 1] }, { duration: 1.8, ease: 'easeOut', at: 0.9 }],
        ['.intro-stars', { opacity: [1, 0.35] }, { duration: 2.4, at: 0 }],
      ]);
      if (cancelled) return;

      // 2. A short beat to admire it
      await animate('.intro-rays', { scale: [1, 1.06, 1] }, { duration: 0.45, ease: 'easeInOut' });
      if (cancelled) return;

      // 3. It glides to the moon's spot in the hero, cooling into moonlight, as the night lifts
      const sun = scope.current.querySelector('.intro-sun') as HTMLElement;
      const from = sun.getBoundingClientRect();
      const moon = document.querySelector('.moon-disc');
      const to = moon?.getBoundingClientRect();
      const dx = to ? to.left + to.width / 2 - (from.left + from.width / 2) : window.innerWidth * 0.3;
      const dy = to ? to.top + to.height / 2 - (from.top + from.height / 2) : -window.innerHeight * 0.3;
      const scale = to ? to.width / from.width : 0.5;

      // the page starts fading in while the sun is still travelling
      window.setTimeout(() => !cancelled && reveal(), 350);

      await animate([
        ['.intro-sun', { x: dx, y: dy, scale }, { duration: 1.3, ease: [0.65, 0, 0.35, 1], at: 0 }],
        ['.intro-sun-cool', { opacity: landsOnMoon() ? 1 : 0 }, { duration: 1.1, at: 0.1 }],
        ['.intro-rays', { opacity: 0 }, { duration: 0.6, at: 0 }],
        ['.intro-veil', { opacity: 0 }, { duration: 1, ease: 'easeInOut', at: 0.3 }],
        // cross-fade into the real moon as it lands (or just fade, if this page has no moon)
        ['.intro-sun', { opacity: 0 }, { duration: to ? 0.3 : 0.6, at: to ? 1.15 : 0.7 }],
      ]);
      if (cancelled) return;

      cancelled = true;
      window.clearTimeout(failsafe);
      finish();
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', skip);
    };
  }, [animate, scope, onReveal, onDone]);

  return (
    <div ref={scope} className="intro" aria-hidden="true">
      <div className="intro-veil">
        <div className="intro-night" />
        <div className="intro-stars" />
        <div className="intro-dawn" />
      </div>
      <div className="intro-sun">
        <div className="intro-rays" />
        <div className="intro-sun-warm" />
        <div className="intro-sun-cool" />
      </div>
      <div className="intro-veil intro-horizon" />
    </div>
  );
}

export default Intro;
