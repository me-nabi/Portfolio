import { useEffect, useRef, useState } from 'react';

/**
 * Reveals an element once it scrolls into view. Returns a ref to attach and a
 * class string ('reveal' / 'reveal is-visible'). Stops observing after the
 * first reveal so the element never fades back out.
 */
export function useReveal({ threshold = 0.12, rootMargin = '0px 0px -8% 0px' } = {}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Old browsers / unusual embeds: just show it.
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return {
    ref,
    revealClass: `reveal ${isVisible ? 'is-visible' : ''}`,
    isVisible,
  };
}
