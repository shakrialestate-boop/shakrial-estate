import { cx } from '../../lib/cx.js';

/** Lucide icon at the token size and stroke. */
export default function Icon({ as: Glyph, large = false, className }) {
  return <Glyph aria-hidden="true" strokeWidth={1.5} className={cx('shrink-0', large ? 'size-icon-lg' : 'size-icon', className)} />;
}
