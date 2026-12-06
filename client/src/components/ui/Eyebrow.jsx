import Icon from './Icon.jsx';
import { toneText } from './IconChip.jsx';
import { cx } from '../../lib/cx.js';

/** Short coloured label above a heading: "Since 2002", "Handpicked"... */
export default function Eyebrow({ text, tone = 'blue', icon, onDark = false, className }) {
  if (!text) return null;
  return (
    <p className={cx('flex items-center gap-2 text-label', onDark ? 'text-accent-on-dark' : toneText(tone), className)}>
      {icon && <Icon as={icon} />}
      {text}
    </p>
  );
}
