import { useEffect, useRef } from 'react';
import { LINKS, RESUME_URL, RESUME_FILENAME } from '../../data/site';
import { ArrowRightIcon, DownloadIcon, GitHubIcon, HuggingFaceIcon, LinkedInIcon } from '../Icons';
import styles from './Hero.module.css';

const FACTS = [
  { value: 'AIR 3', label: 'e-Yantra Robotics Competition, IIT Bombay' },
  { value: 'ISRO', label: 'URSC intern, mission planning' },
  { value: 'Patent', label: 'filed for Project ARIA' },
  { value: '10+', label: 'hackathon wins' },
];

const SOCIALS = [
  { label: 'GitHub', href: LINKS.github, Icon: GitHubIcon },
  { label: 'LinkedIn', href: LINKS.linkedin, Icon: LinkedInIcon },
  { label: 'Hugging Face', href: LINKS.huggingface, Icon: HuggingFaceIcon },
];

const webglOK = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

const currentTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

const Hero = () => {
  const stageRef = useRef(null);
  const letterRef = useRef(null);
  const floorRef = useRef(null);
  const areasRef = useRef(null);

  // A 3D arm stands on the facts row and puts the dot back on the "i" of the
  // name (see heroArm.js). three.js loads as its own chunk, after first paint.
  useEffect(() => {
    const stage = stageRef.current;
    const letter = letterRef.current;
    const floor = floorRef.current;
    const areas = areasRef.current;
    if (!stage || !floor || !webglOK()) return undefined;

    let api = null;
    let cancelled = false;
    import('./heroArm').then(({ createArmHero }) => {
      if (cancelled) return;
      api = createArmHero({
        stage,
        letter,
        floor,
        labels: areas ? [...areas.querySelectorAll('.track')] : [],
        theme: currentTheme(),
      });
    });
    const onTheme = (e) => api?.setTheme(e.detail);
    window.addEventListener('themechange', onTheme);
    return () => {
      cancelled = true;
      window.removeEventListener('themechange', onTheme);
      api?.destroy();
    };
  }, []);

  return (
    <section ref={stageRef} id="top" className={styles.hero} aria-labelledby="hero-title">
      <div className="container">
        <div className={styles.copy}>
          <p className={styles.kicker}>
            <span className={styles.dot} aria-hidden="true" />
            Open to roles · Bengaluru, India
          </p>

          <h1 id="hero-title" className={styles.name}>
            <span className="sr-only">Md Ehtasham Nabi</span>
            {/* The arm swaps this "i" for a dotless one while it carries the dot. */}
            <span aria-hidden="true">
              Md Ehtasham<br />
              Nab<span ref={letterRef}>i</span>
            </span>
          </h1>

          <ul ref={areasRef} className={styles.areas} aria-label="Areas">
            <li><span className="track" data-track="applied">AI</span></li>
            <li><span className="track" data-track="vision">Computer Vision</span></li>
            <li><span className="track" data-track="physical">Physical AI</span></li>
          </ul>

          <p className={styles.bio}>
            AI engineer. I work on computer vision, perception and robot learning, and I ship
            LLM systems that run in production.
          </p>

          <div className={styles.ctas}>
            <a href="#projects" className="btn btn-primary">
              View projects <ArrowRightIcon size={16} />
            </a>
            <a href={RESUME_URL} download={RESUME_FILENAME} className="btn btn-ghost">
              <DownloadIcon size={16} /> Résumé
            </a>
            <div className={styles.socials}>
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.social}
                  aria-label={label}
                  title={label}
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <dl ref={floorRef} className={styles.facts}>
          {FACTS.map((f) => (
            <div key={f.value} className={styles.fact}>
              <dt className={styles.factValue}>{f.value}</dt>
              <dd className={styles.factLabel}>{f.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Hero;
