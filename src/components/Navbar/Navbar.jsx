import { useState, useEffect } from 'react';
import { RESUME_URL, RESUME_FILENAME } from '../../data/site';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { id: 'hero', label: 'home' },
  { id: 'training', label: 'experience' },
  { id: 'inference', label: 'projects' },
  { id: 'stack', label: 'stack' },
  { id: 'arsenal', label: 'achievements' },
  { id: 'deploy_me', label: 'contact' },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuActive, setMenuActive] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll-spy: highlight whichever section currently owns the viewport.
  useEffect(() => {
    const sections = NAV_LINKS
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuActive(false);

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
      <a href="#hero" className={styles.logo}>
        <span className={styles.name}>Nabi</span>
        <span className={styles.method}>.portfolio()</span>
      </a>

      <ul
        id="nav-menu"
        className={`${styles.navLinks} ${menuActive ? styles.active : ''}`}
      >
        {NAV_LINKS.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              onClick={closeMenu}
              className={activeSection === id ? styles.activeLink : ''}
              aria-current={activeSection === id ? 'true' : undefined}
            >
              {label}
            </a>
          </li>
        ))}
        <li>
          <a
            href={RESUME_URL}
            download={RESUME_FILENAME}
            className={styles.resumeBtn}
            onClick={closeMenu}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            resume.pdf
          </a>
        </li>
      </ul>

      <button
        type="button"
        className={`${styles.hamburger} ${menuActive ? styles.active : ''}`}
        onClick={() => setMenuActive((v) => !v)}
        aria-label={menuActive ? 'Close menu' : 'Open menu'}
        aria-expanded={menuActive}
        aria-controls="nav-menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
    </nav>
  );
};

export default Navbar;