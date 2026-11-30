import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import Modal from '../../components/Modal/Modal.tsx';
import Ornament from '../../components/Ornament/Ornament.tsx';
import Lanterns from '../../components/Lanterns/Lanterns.tsx';
import { artPieces, type ArtPiece } from '../../data/art.ts';
import './Gallery.css';

function Media({ piece, className }: { piece: ArtPiece; className?: string }) {
  return piece.kind === 'video' ? (
    <video className={className} src={piece.src} muted loop autoPlay playsInline aria-label={piece.title} />
  ) : (
    <img className={className} src={piece.src} alt={piece.title} loading="lazy" />
  );
}

function Gallery() {
  const [active, setActive] = useState<ArtPiece | null>(null);
  const close = useCallback(() => setActive(null), []);

  return (
    <section className="section gallery">
      <header className="page-header gallery-header">
        <Lanterns withMoon />
        <Ornament className="heading-ornament" />
        <motion.span
          className="eyebrow"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          Digital art
        </motion.span>
        <motion.h1
          className="section-title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.08 }}
        >
          Things I've <em>drawn</em>
        </motion.h1>
        <motion.p
          className="section-lede"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.16 }}
        >
          Illustrations and animations. Select a piece to see it up close.
        </motion.p>
      </header>

      <div className="masonry">
        {artPieces.map((piece, i) => (
          <motion.button
            key={piece.title}
            className="art"
            onClick={() => setActive(piece)}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <Media piece={piece} className="art-media" />
            <span className="art-caption">
              <span className="art-title">{piece.title}</span>
              <span className="art-desc">{piece.description}</span>
            </span>
          </motion.button>
        ))}
      </div>

      <Modal open={active !== null} onClose={close} title={active?.title ?? ''} className="lightbox">
        {active && (
          <>
            <Media piece={active} className="lightbox-media" />
            <div className="lightbox-footer">
              <p>{active.description}</p>
              <a className="btn" href={active.instagramUrl} target="_blank" rel="noopener noreferrer">
                View on Instagram <span className="arrow">↗</span>
              </a>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}

export default Gallery;
