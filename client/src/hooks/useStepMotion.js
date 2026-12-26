import { useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';

// Same curve as --ease in tokens.css: quick start, long soft landing
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';
const EXIT_MS = 140;
const ENTER_MS = 380;
const SHIFT = 24; // px the content travels sideways

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Moves between steps in one continuous motion: the old question slides out and fades,
 * the panel eases to the new height (no jump), and the new question slides in from the
 * side it is heading to. Forward goes left, Back goes right.
 *
 * stage: wrapper whose height animates. content: the keyed step inside it.
 * run(change, direction) applies `change` (state updates) at the hidden midpoint.
 * Clicks during a move are ignored, so double taps cannot skip a question.
 */
export function useStepMotion() {
  const stage = useRef(null);
  const content = useRef(null);
  const busy = useRef(false);

  const run = useCallback(async (change, direction = 1, after) => {
    if (busy.current) return;
    const box = stage.current;
    const old = content.current;
    if (!box || !old || reducedMotion() || !old.animate) {
      flushSync(change);
      after?.();
      return;
    }
    busy.current = true;
    // A quick second tap can land while the last move is still settling: finish it first
    box.getAnimations().forEach((a) => a.cancel());
    box.style.overflow = '';
    const from = box.getBoundingClientRect().height;

    const exit = old.animate(
      [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: `translateX(${-SHIFT * direction}px)` }],
      { duration: EXIT_MS, easing: EASE_IN, fill: 'forwards' },
    );
    try {
      await exit.finished;
    } catch {
      /* cancelled: carry on */
    }

    flushSync(change);
    exit.cancel(); // in case the same element stayed mounted
    after?.();

    const next = content.current;
    const to = box.getBoundingClientRect().height;
    box.style.overflow = 'hidden';
    const grow = box.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: ENTER_MS, easing: EASE_OUT });
    next?.animate(
      [{ opacity: 0, transform: `translateX(${SHIFT * direction}px)` }, { opacity: 1, transform: 'translateX(0)' }],
      { duration: ENTER_MS, easing: EASE_OUT },
    );
    // Accept the next tap once most of the move is done; it already feels settled
    setTimeout(() => { busy.current = false; }, ENTER_MS * 0.6);
    grow.finished.catch(() => {}).finally(() => { box.style.overflow = ''; });
  }, []);

  return { stage, content, run };
}
