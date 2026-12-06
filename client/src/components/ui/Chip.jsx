import { cx } from '../../lib/cx.js';

/** Filter toggle. */
export default function Chip({ active = false, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cx(
        'min-h-control-sm shrink-0 whitespace-nowrap rounded-pill border px-4 text-small transition-colors md:px-5',
        active ? 'border-navy bg-navy text-white' : 'border-text bg-white text-text hover:bg-surface',
      )}
      {...props}
    >
      {children}
    </button>
  );
}
