/** Small admin-only pieces: tone styles, status pill, live switch. */
import { cx } from '../lib/cx.js';

export const toneStyles = {
  blue: { text: 'text-pop-blue', soft: 'bg-pop-blue-soft', bar: 'bg-pop-blue' },
  green: { text: 'text-pop-green', soft: 'bg-pop-green-soft', bar: 'bg-pop-green' },
  yellow: { text: 'text-pop-yellow', soft: 'bg-pop-yellow-soft', bar: 'bg-pop-yellow-mark' },
  red: { text: 'text-pop-red', soft: 'bg-pop-red-soft', bar: 'bg-pop-red' },
  navy: { text: 'text-navy', soft: 'bg-surface', bar: 'bg-navy' },
};
export const tone = (name) => toneStyles[name] ?? toneStyles.blue;

export function Pill({ children, color = 'blue' }) {
  const t = tone(color);
  return <span className={cx('inline-flex min-h-badge items-center whitespace-nowrap px-2 text-small font-medium', t.soft, t.text)}>{children}</span>;
}

/** Square toggle switch. */
export function Switch({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx('relative h-6 w-10 shrink-0 border transition-colors duration-fast disabled:opacity-50', checked ? 'border-pop-green bg-pop-green' : 'border-border-strong bg-white')}
    >
      <span className={cx('absolute left-1 top-1/2 size-4 -translate-y-1/2 transition-transform duration-fast', checked ? 'translate-x-4 bg-white' : 'bg-border-strong')} />
    </button>
  );
}

/** Four colour stripe used as a brand mark in the admin. */
export function Stripe({ className }) {
  return (
    <span aria-hidden="true" className={cx('flex h-1', className)}>
      {['blue', 'green', 'yellow', 'red'].map((n) => <span key={n} className={cx('flex-1', tone(n).bar)} />)}
    </span>
  );
}

export const isTyping = (event) => {
  const el = event.target;
  return el?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el?.tagName);
};
