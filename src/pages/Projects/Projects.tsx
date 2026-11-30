import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import Modal from '../../components/Modal/Modal.tsx';
import Ornament from '../../components/Ornament/Ornament.tsx';
import Lanterns from '../../components/Lanterns/Lanterns.tsx';
import { projects, type Project } from '../../data/projects.ts';
import './Projects.css';

function Projects() {
  const [active, setActive] = useState<Project | null>(null);
  const close = useCallback(() => setActive(null), []);

  return (
    <section className="section projects">
      <header className="page-header projects-header">
        <Lanterns />
        <Ornament className="heading-ornament" />
        <motion.span
          className="eyebrow"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          Selected work
        </motion.span>
        <motion.h1
          className="section-title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.08 }}
        >
          Things I've <em>built</em>
        </motion.h1>
      </header>

      <div className="project-list">
        {projects.map((project, i) => (
          <motion.article
            key={project.slug}
            className="project glass"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="project-media">
              <img src={project.image} alt={`${project.title} screenshot`} loading="lazy" />
            </div>

            <div className="project-body">
              <span className="project-index">{String(i + 1).padStart(2, '0')}</span>
              <h2 className="project-title">{project.title}</h2>
              <p className="project-summary">{project.summary}</p>
              <ul className="project-tech">
                {project.tech.map((t) => (
                  <li key={t} className="tag">{t}</li>
                ))}
              </ul>
              <div className="project-actions">
                {project.videoUrl && (
                  <button className="btn btn-primary" onClick={() => setActive(project)}>
                    Watch demo <span className="arrow">▶</span>
                  </button>
                )}
                {project.liveUrl && (
                  <a className="btn btn-primary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                    Visit site <span className="arrow">↗</span>
                  </a>
                )}
                {project.githubUrl && (
                  <a className="btn" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                    Source <span className="arrow">↗</span>
                  </a>
                )}
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      <Modal open={active !== null} onClose={close} title={active?.title ?? ''}>
        {active && (
          <>
            {active.videoUrl && (
              <video className="demo-video" src={active.videoUrl} controls autoPlay playsInline />
            )}
            <p className="demo-description">{active.description}</p>
            <ul className="project-tech">
              {active.tech.map((t) => (
                <li key={t} className="tag">{t}</li>
              ))}
            </ul>
            {active.githubUrl && (
              <a className="btn demo-link" href={active.githubUrl} target="_blank" rel="noopener noreferrer">
                View on GitHub <span className="arrow">↗</span>
              </a>
            )}
          </>
        )}
      </Modal>
    </section>
  );
}

export default Projects;
