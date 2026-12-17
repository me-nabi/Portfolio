import { useEffect, useRef, useState } from 'react';
import { achievementsData } from '../../data/achievements';
import { useReveal } from '../../hooks/useReveal';
import { CloseIcon } from '../Icons';
import styles from './Achievements.module.css';

const RANK_CLASS = { 1: styles.gold, 2: styles.silver, 3: styles.bronze };

const Place = ({ win }) => (
  <span className={`${styles.place} ${RANK_CLASS[win.rank] || ''}`}>{win.place}</span>
);

const PhotoButton = ({ win, className, onOpen }) => (
  <button
    type="button"
    className={`${styles.photo} ${className || ''}`}
    onClick={() => onOpen(win)}
    aria-label={`View photo: ${win.name}, ${win.place}`}
  >
    <img
      src={win.image}
      alt={win.alt}
      loading="lazy"
      decoding="async"
      className={win.fit === 'contain' ? styles.contain : undefined}
    />
    <Place win={win} />
  </button>
);

const meta = (win) => [win.org, win.year].filter(Boolean).join(' · ');

const Achievements = () => {
  const { ref, revealClass } = useReveal({ threshold: 0.05 });
  const [open, setOpen] = useState(null);
  const dialogRef = useRef(null);

  const featured = achievementsData.filter((a) => a.featured);
  const rest = achievementsData.filter((a) => !a.featured);
  const firsts = achievementsData.filter((a) => a.rank === 1).length;

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <section id="awards" className="section" aria-labelledby="awards-title">
      <div ref={ref} className={`container ${revealClass}`}>
        <header className="section-head">
          <span className="section-index">05 / Awards</span>
          <h2 id="awards-title" className="section-title">Awards</h2>
          <p className="section-lede">
            {achievementsData.length} podium finishes, {firsts} of them first place.
          </p>
        </header>

        <div className={styles.featured}>
          {featured.map((win) => (
            <article key={win.id} className={styles.feature}>
              <PhotoButton win={win} className={styles.featurePhoto} onOpen={setOpen} />
              <div className={styles.featureBody}>
                <p className={styles.meta}>{meta(win)}</p>
                <h3 className={styles.featureTitle}>{win.name}</h3>
                {win.placeNote && <p className={styles.placeNote}>{win.placeNote}</p>}
                {win.desc && <p className={styles.desc}>{win.desc}</p>}
                {win.tags && (
                  <div className="tag-list">
                    {win.tags.map((t) => (
                      <span key={t} className="tag">{t}</span>
                    ))}
                  </div>
                )}
                {win.team && <p className={styles.team}>Team: {win.team}</p>}
              </div>
            </article>
          ))}
        </div>

        <ul className={styles.grid}>
          {rest.map((win) => (
            <li key={win.id} className={styles.tile}>
              <PhotoButton win={win} onOpen={setOpen} />
              <div className={styles.tileBody}>
                <h3 className={styles.tileTitle}>{win.name}</h3>
                <p className={styles.meta}>{meta(win)}</p>
                {win.desc && <p className={styles.tileDesc}>{win.desc}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.lightbox}
        onClose={() => setOpen(null)}
        onClick={(e) => {
          // Clicking the backdrop (the dialog element itself) closes it.
          if (e.target === e.currentTarget) setOpen(null);
        }}
        aria-label={open ? `${open.name}, ${open.place}` : 'Photo'}
      >
        {open && (
          <figure className={styles.lbFigure}>
            <img src={open.image} alt={open.alt} />
            <figcaption>
              <span>
                <strong>{open.name}</strong> · {open.place}
              </span>
              <span className={styles.lbMeta}>
                {meta(open)}
                {open.team ? ` · ${open.team}` : ''}
              </span>
            </figcaption>
            <button type="button" className={styles.lbClose} onClick={() => setOpen(null)} aria-label="Close photo">
              <CloseIcon size={20} />
            </button>
          </figure>
        )}
      </dialog>
    </section>
  );
};

export default Achievements;
