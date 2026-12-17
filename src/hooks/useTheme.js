import { useCallback, useEffect, useState } from 'react';

const getInitial = () => {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
};

/**
 * Light/dark theme. index.html sets data-theme before first paint (saved
 * choice → OS preference); this hook keeps it in sync, saves explicit
 * choices, and follows OS changes until the visitor picks one themselves.
 * Fires a `themechange` event so canvas drawings can re-read the colours.
 */
export function useTheme() {
  const [theme, setTheme] = useState(getInitial);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelectorAll('meta[name="theme-color"]');
    const color = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
    meta.forEach((m) => m.setAttribute('content', color));
    window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => {
      let saved = null;
      try {
        saved = localStorage.getItem('theme');
      } catch {
        /* storage blocked: just follow the OS */
      }
      if (!saved) setTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('theme', next);
      } catch {
        /* private mode etc. — the toggle still works for this visit */
      }
      return next;
    });
  }, []);

  return { theme, toggle };
}
