import Icon from './Icon.jsx';
import { cx } from '../../lib/cx.js';

export const tones = ['blue', 'green', 'yellow', 'red'];
const text = { blue: 'text-pop-blue', green: 'text-pop-green', yellow: 'text-pop-yellow', red: 'text-pop-red' };
export const toneText = (tone) => text[tone] ?? text.blue;

/** A small playful icon: coloured line icon on a white (or surface) square. */
export default function IconChip({ icon, tone = 'blue', on = 'surface', className }) {
  return (
    <span className={cx('flex size-chip shrink-0 items-center justify-center rounded-image', on === 'white' ? 'bg-surface' : 'bg-white', toneText(tone), className)}>
      <Icon as={icon} />
    </span>
  );
}
