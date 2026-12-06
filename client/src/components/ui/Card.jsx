import { cx } from '../../lib/cx.js';

const tones = {
  surface: 'bg-surface',
  outline: 'border bg-white',
  navy: 'on-dark bg-navy text-white',
  white: 'bg-white',
};

export default function Card({ as: Tag = 'div', tone = 'surface', interactive = false, className, children, ...props }) {
  return (
    <Tag
      className={cx(
        'rounded-card',
        tones[tone],
        interactive && 'lift-on-hover group transition duration-base hover:translate-y-lift hover:shadow-raised',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}
