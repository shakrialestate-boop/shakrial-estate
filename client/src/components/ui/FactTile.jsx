import { cx } from '../../lib/cx.js';

/** Label and value. Renders nothing when the value is empty. */
export default function FactTile({ label, value, tone = 'white' }) {
  const text = Array.isArray(value) ? value.filter(Boolean).join(', ') : value;
  if (!text && text !== 0) return null;
  return (
    <div className={cx('min-w-0 rounded-image p-3 md:p-4', tone === 'white' ? 'bg-white' : 'bg-surface')}>
      <dt className="text-small text-muted">{label}</dt>
      <dd className="break-words text-small font-medium tabular-nums md:text-body md:font-medium">{text}</dd>
    </div>
  );
}
