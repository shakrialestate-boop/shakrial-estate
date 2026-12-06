import { cx } from '../../lib/cx.js';

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const modKey = isMac ? '⌘' : 'Ctrl';

/** Keyboard shortcut hint. Hidden on touch screens, where it means nothing. dark: on a navy button. */
export default function Kbd({ children, dark = false, className }) {
  return (
    <kbd
      className={cx(
        'hidden min-h-kbd min-w-kbd items-center justify-center border px-1 font-sans text-small pointer-fine:inline-flex',
        dark ? 'border-on-dark-muted text-on-dark-muted' : 'border-border-strong bg-white text-muted',
        className,
      )}
    >
      {children}
    </kbd>
  );
}
