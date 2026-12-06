import { forwardRef, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import BuildScene from '../art/BuildScene.jsx';
import Icon from '../ui/Icon.jsx';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { cx } from '../../lib/cx.js';

/** The illustration with its looping details: pauses off screen and on request (WCAG 2.2.2). */
const LoopArt = forwardRef(function LoopArt({ className }, sceneRef) {
  const box = useRef(null);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className={cx('relative', (paused || !visible) && 'loops-paused', className)}>
      <BuildScene ref={sceneRef} className="absolute inset-0 size-full" />
      {!reduced && (
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? 'Play background animation' : 'Pause background animation'}
          className="absolute bottom-2 right-0 flex size-control-sm items-center justify-center rounded-pill border border-white bg-navy text-white"
        >
          <Icon as={paused ? Play : Pause} />
        </button>
      )}
    </div>
  );
});

export default LoopArt;
