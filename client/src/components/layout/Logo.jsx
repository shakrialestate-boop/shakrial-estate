import { brand } from '../../data/content.js';
import { cx } from '../../lib/cx.js';

export default function Logo({ small = false }) {
  return (
    <span className={cx('flex shrink-0 items-center justify-center rounded-pill bg-white p-1', small ? 'size-logo-sm' : 'size-logo')}>
      <img src="/logo.png" alt={`${brand.name} logo`} className="size-full object-contain" />
    </span>
  );
}
