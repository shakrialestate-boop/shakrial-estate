import Eyebrow from './Eyebrow.jsx';
import { cx } from '../../lib/cx.js';

/** eyebrow: { text, tone, icon } */
export default function SectionHeading({ title, text, action, id, eyebrow, onDark = false, className }) {
  return (
    <div className={cx('mb-heading flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between', className)}>
      <div className="space-y-3">
        {eyebrow && <Eyebrow {...eyebrow} />}
        <h2 id={id} className="max-w-measure-heading text-h2">{title}</h2>
        {text && <p className={cx('max-w-measure', onDark ? 'text-on-dark-muted' : 'text-muted')}>{text}</p>}
      </div>
      {action}
    </div>
  );
}
