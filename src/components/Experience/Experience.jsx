import { useEffect, useRef, useState } from 'react';
import { experienceData } from '../../data/experience';
import { TRACKS } from '../../data/site';
import { useReveal } from '../../hooks/useReveal';
import { ExternalIcon } from '../Icons';
import styles from './Experience.module.css';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// 'Jul 2026' → months since year 0; 'Present' → this month.
const toMonths = (s) => {
  if (s === 'Present') {
    const d = new Date();
    return d.getFullYear() * 12 + d.getMonth();
  }
  const [m, y] = s.split(' ');
  return Number(y) * 12 + MONTHS.indexOf(m);
};

// Inclusive month count, e.g. Jan–Jun → '6 mo'.
const duration = (start, end) => {
  const n = Math.max(1, toMonths(end) - toMonths(start) + 1);
  if (n < 12) return `${n} mo`;
  const y = Math.floor(n / 12);
  const m = n % 12;
  return m ? `${y} yr ${m} mo` : `${y} yr`;
};

/**
 * The timeline is a robot's route: a dashed path with one joint (a
 * station) per role, and a small AMR that drives along it as the page
 * scrolls. Each joint "engages" (its rotor turns a quarter turn) once the
 * robot reaches it; the current role's joint pulses. The robot faces the
 * way it is moving. Reduced motion: it waits at the end, every joint on.
 *
 * The robot is moved straight through its style (no re-render per frame);
 * React only re-renders when the number of engaged joints changes.
 */
const useRoute = (count) => {
  const listRef = useRef(null);
  const amrRef = useRef(null);
  const itemRefs = useRef([]);
  const [engaged, setEngaged] = useState(0);

  useEffect(() => {
    const el = listRef.current;
    const amr = amrRef.current;
    if (!el || !amr) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let lastY = null;
    let stop = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      // The robot follows a line 60% of the way down the viewport, kept on the route.
      const end = r.height - 56;
      const y = reduce ? end : Math.min(end, Math.max(18, window.innerHeight * 0.6 - r.top));
      el.style.setProperty('--amr-y', `${y}px`);
      if (lastY !== null && Math.abs(y - lastY) > 0.5) {
        amr.dataset.dir = y < lastY ? 'up' : 'down';
        amr.dataset.moving = '';
        clearTimeout(stop);
        stop = setTimeout(() => delete amr.dataset.moving, 220);
      }
      lastY = y;
      const n = itemRefs.current.filter((li) => li && li.offsetTop + 44 <= y + 10).length;
      setEngaged(reduce ? count : n);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    if (reduce) return;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(stop);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [count]);

  return { listRef, amrRef, itemRefs, engaged };
};

// Top-down view of a small differential-drive AMR. It faces down (+y) by
// default; the CSS turns it round when it drives up.
const Amr = ({ amrRef }) => (
  <div ref={amrRef} className={styles.amr} data-dir="down" aria-hidden="true">
    <svg viewBox="-20 -20 40 40" width="48" height="48">
      <g className={styles.scan}>
        <path d="M0 -2 L-9 15 A19 19 0 0 0 9 15 Z" />
      </g>
      <rect className={styles.wheel} x="-14" y="-6" width="4" height="11" rx="1.5" />
      <rect className={styles.wheel} x="10" y="-6" width="4" height="11" rx="1.5" />
      <circle className={styles.wheel} cx="-6" cy="-13.2" r="1.4" />
      <circle className={styles.wheel} cx="6" cy="-13.2" r="1.4" />
      <rect className={styles.body} x="-10.5" y="-12" width="21" height="24" rx="5" />
      <rect className={styles.deck} x="-7" y="-9" width="14" height="14" rx="2.5" />
      <rect className={styles.bumper} x="-7" y="9" width="14" height="2" rx="1" />
      <circle className={styles.status} cx="7" cy="-9" r="1.1" />
      <circle className={styles.lidar} cx="0" cy="-2" r="3.4" />
      <circle className={styles.lidarDot} cx="0" cy="-2" r="1.1" />
    </svg>
  </div>
);

const Experience = () => {
  const { ref, revealClass } = useReveal({ threshold: 0.05 });
  const { listRef, amrRef, itemRefs, engaged } = useRoute(experienceData.length);

  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div ref={ref} className={`container ${revealClass}`}>
        <header className="section-head">
          <span className="section-index">03 / Experience</span>
          <h2 id="experience-title" className="section-title">Experience</h2>
        </header>

        <div ref={listRef} className={styles.route}>
          <Amr amrRef={amrRef} />
          <ol className={styles.timeline}>
          {experienceData.map((job, i) => (
            <li
              key={job.id}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              className={`${styles.item} ${i < engaged ? styles.engaged : ''} ${job.current ? styles.current : ''}`}
            >
              <span className={styles.joint} aria-hidden="true">
                <span className={styles.rotor} />
              </span>

              <div className={styles.when}>
                <span className={styles.jointId} aria-hidden="true">
                  J{experienceData.length - i}
                </span>
                <span className={styles.dates}>
                  {job.start} – {job.end}
                </span>
                <span className={styles.where}>
                  {duration(job.start, job.end)}
                  {job.location && ` · ${job.location}`}
                </span>
                {job.current && <span className={styles.now}>Current</span>}
              </div>

              <div className={styles.what}>
                <h3 className={styles.role}>{job.role}</h3>
                <p className={styles.org}>
                  {job.link ? (
                    <a href={job.link} target="_blank" rel="noreferrer">
                      {job.org} <ExternalIcon size={13} />
                    </a>
                  ) : (
                    job.org
                  )}
                  {job.orgNote && <span className={styles.orgNote}> · {job.orgNote}</span>}
                </p>
                <ul className={styles.trackList} aria-label="Areas">
                  {job.tracks.map((t) => (
                    <li key={t}>
                      <span className="track" data-track={t}>{TRACKS[t].short}</span>
                    </li>
                  ))}
                </ul>
                <p className={styles.summary}>{job.summary}</p>
                <ul className={styles.bullets}>
                  {job.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="tag-list">
                  {job.stack.map((s) => (
                    <span key={s} className="tag">{s}</span>
                  ))}
                </div>
              </div>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Experience;
