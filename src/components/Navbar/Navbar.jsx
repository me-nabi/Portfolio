import { useEffect, useRef, useState } from 'react';
import { RESUME_URL, RESUME_FILENAME } from '../../data/site';
import { DownloadIcon, MoonIcon, SunIcon } from '../Icons';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
];

const Navbar = ({ theme, onToggleTheme }) => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const sheetRef = useRef(null);
  const burgerRef = useRef(null);
  const followedLink = useRef(false); // closed by picking a link: let focus go there
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy: the section crossing the middle band of the viewport is current.
  useEffect(() => {
    // The hero (#top) is watched too, so scrolling back up clears the highlight.
    const sections = ['top', ...NAV_LINKS.map(({ id }) => id)]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Mobile menu: lock page scroll, make the page behind it inert so focus
  // stays in the header and sheet, move focus into the sheet, close on Escape,
  // and close if the viewport grows past the breakpoint while it is open.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prevRoot = root.style.overflow;
    const prev = document.body.style.overflow;
    root.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    const behind = [document.getElementById('main'), document.querySelector('footer')].filter(Boolean);
    behind.forEach((el) => {
      el.inert = true;
    });
    const sheet = sheetRef.current;
    const burger = burgerRef.current;
    sheet?.querySelector('a')?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const mq = window.matchMedia('(min-width: 961px)');
    const onMq = (e) => e.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMq);
    return () => {
      root.style.overflow = prevRoot;
      document.body.style.overflow = prev;
      behind.forEach((el) => {
        el.inert = false;
      });
      // Closed with Escape or the toggle: hand focus back to the toggle.
      if (!followedLink.current && sheet?.contains(document.activeElement)) {
        burger?.focus({ preventScroll: true });
      }
      followedLink.current = false;
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
    };
  }, [open]);

  const close = () => setOpen(false);
  const closeFromLink = () => {
    followedLink.current = true;
    setOpen(false);
  };
  const isDark = theme === 'dark';

  return (
    <header className={`${styles.nav} ${scrolled || open ? styles.scrolled : ''}`}>
      <div className={`container ${styles.inner}`}>
        <a href="#top" className={styles.brand} onClick={close} aria-label="Md Ehtasham Nabi, back to top">
          <img src="/favicon-48.png" alt="" width="28" height="28" className={styles.mark} />
          <span className={styles.brandText}>
            <span className={styles.brandName}>Md Ehtasham Nabi</span>
            <span className={styles.brandRole}>AI · Vision · Physical AI</span>
          </span>
        </a>

        <nav aria-label="Primary" className={styles.desktopNav}>
          <ul className={styles.links}>
            {NAV_LINKS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={active === id ? styles.active : undefined}
                  aria-current={active === id ? 'location' : undefined}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Light theme' : 'Dark theme'}
          >
            {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>

          <a href={RESUME_URL} download={RESUME_FILENAME} className={styles.resume}>
            <DownloadIcon size={16} />
            <span>Résumé</span>
          </a>

          <button
            type="button"
            ref={burgerRef}
            className={`${styles.burger} ${open ? styles.burgerOpen : ''}`}
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        ref={sheetRef}
        className={`${styles.sheet} ${open ? styles.sheetOpen : ''}`}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Mobile" className="container">
          <ul className={styles.sheetLinks}>
            {NAV_LINKS.map(({ id, label }, i) => (
              <li key={id}>
                <a href={`#${id}`} onClick={closeFromLink} className={active === id ? styles.active : undefined}>
                  <span className={styles.sheetIndex}>{String(i + 1).padStart(2, '0')}</span>
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <a href={RESUME_URL} download={RESUME_FILENAME} className={`btn btn-primary ${styles.sheetResume}`} onClick={close}>
            <DownloadIcon size={16} /> Download résumé
          </a>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
