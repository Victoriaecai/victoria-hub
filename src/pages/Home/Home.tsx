import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, type Variants } from 'framer-motion';
import Modal from '../../components/Modal/Modal.tsx';
import HeroScene from '../../components/Scene/HeroScene.tsx';
import Ornament from '../../components/Ornament/Ornament.tsx';
import { useIntroDone } from '../../components/Intro/intro-context.ts';
import { EMAIL, socials } from '../../data/profile.ts';
import './Home.css';

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] },
  }),
};

function Home() {
  // Hold the hero back until the opening cutscene hands over to the page
  const introDone = useIntroDone();
  const reveal = introDone ? 'show' : 'hidden';
  const [emailOpen, setEmailOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const closeEmail = useCallback(() => setEmailOpen(false), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (e.g. insecure context); the address is still visible to copy by hand.
    }
  };

  return (
    <>
      <section className="hero">
        <HeroScene />

        <div className="hero-content">
          <motion.span className="eyebrow" variants={rise} initial="hidden" animate={reveal} custom={0}>
            Computer Science &amp; Art
          </motion.span>

          <motion.h1 className="hero-title" variants={rise} initial="hidden" animate={reveal} custom={1}>
            <span className="hero-first">Victoria</span>
            <em className="hero-last">Cai</em>
          </motion.h1>

          <motion.div className="hero-actions" variants={rise} initial="hidden" animate={reveal} custom={2}>
            <Link to="/projects" className="btn btn-light">
              See my work <span className="arrow">→</span>
            </Link>
            <button className="btn btn-ghost-light" onClick={() => setEmailOpen(true)}>
              Get in touch
            </button>
          </motion.div>
        </div>
      </section>

      <section id="about" className="section about">
        <motion.div
          className="about-heading"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <Ornament className="heading-ornament" />
          <span className="eyebrow">About</span>
          <h2 className="section-title">
            Hello, I'm <em>Victoria</em>
          </h2>
        </motion.div>

        <motion.div
          className="about-body"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <p>
            I'm a computer science student at the University of Toronto. I love building things that
            are both useful and beautiful.
          </p>
          <p>
            In my spare time I'm a digital artist, nail artist and big-time music enjoyer. Thanks for
            visiting. Enjoy your stay!
          </p>

          <ul className="link-list">
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer">
                  <span className="link-label">{s.label}</span>
                  <span className="link-handle">{s.handle}</span>
                  <span className="link-arrow">↗</span>
                </a>
              </li>
            ))}
            <li>
              <button onClick={() => setEmailOpen(true)}>
                <span className="link-label">Email</span>
                <span className="link-handle">{EMAIL}</span>
                <span className="link-arrow">→</span>
              </button>
            </li>
          </ul>
        </motion.div>
      </section>

      <Modal open={emailOpen} onClose={closeEmail} title="Say hello" className="email-modal">
        <p className="email-modal-text">
          Whether it's internships, projects or just chatting, my inbox is open.
        </p>
        <div className="email-address">{EMAIL}</div>
        <div className="email-actions">
          <button className="btn btn-primary" onClick={copyEmail}>
            {copied ? 'Copied ✓' : 'Copy address'}
          </button>
          <a className="btn" href={`mailto:${EMAIL}`}>
            Open mail app
          </a>
        </div>
      </Modal>
    </>
  );
}

export default Home;
