import { useEffect, useRef, useState } from 'react';

/**
 * Reveals an element once it scrolls into view. Returns a ref to attach and the
 * class string for the section. Stops observing after the first reveal so the
 * section never fades back out.
 */
export function useReveal({ threshold = 0.15 } = {}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return {
    ref,
    className: `section reveal ${isVisible ? 'is-visible' : ''}`,
    isVisible,
  };
}