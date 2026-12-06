import { cx } from '../../lib/cx.js';

const tones = { white: 'bg-white', surface: 'bg-surface', navy: 'on-dark bg-navy text-white' };

export default function Section({ tone = 'white', className, containerClassName, children, ...props }) {
  return (
    <section data-tone={tone} className={cx('py-section', tones[tone], className)} {...props}>
      <div className={cx('container-page', containerClassName)}>{children}</div>
    </section>
  );
}
