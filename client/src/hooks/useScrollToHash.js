import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const positions = new Map();
if (typeof window !== 'undefined') window.history.scrollRestoration = 'manual';

/**
 * New page: top, or the #id element. Back/forward: where you were.
 * Replace navigations (filters, sorting, load more) leave the scroll alone.
 */
export function useScrollToHash() {
  const { key, hash } = useLocation();
  const type = useNavigationType();

  useLayoutEffect(() => {
    const saved = positions.get(key);
    const save = () => positions.set(key, window.scrollY);
    const frame = requestAnimationFrame(() => {
      if (type !== 'REPLACE') {
        const target = hash && document.getElementById(hash.slice(1));
        if (type === 'POP' && saved !== undefined) window.scrollTo(0, saved);
        else if (target) target.scrollIntoView();
        else window.scrollTo(0, 0);
      }
      save();
      window.addEventListener('scroll', save, { passive: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', save);
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}
