import Card from '../ui/Card.jsx';
import { cx } from '../../lib/cx.js';
import { toneText } from '../ui/IconChip.jsx';

function RowStep({ number, title, text, active, tone }) {
  return (
    <Card
      as="li"
      tone={active ? 'white' : 'surface'}
      aria-current={active ? 'step' : undefined}
      className={cx('flex items-start gap-4 p-card text-text transition duration-base', active && 'shadow-float')}
    >
      <span
        className={cx(
          'flex size-control-sm shrink-0 items-center justify-center rounded-pill text-label transition-colors',
          active ? 'bg-blue text-white' : cx('bg-white tabular-nums', toneText(tone)),
        )}
      >
        {number}
      </span>
      <span>
        <span className="block text-body font-medium">{title}</span>
        {text && <span className="block text-small text-muted">{text}</span>}
      </span>
    </Card>
  );
}

function TallStep({ number, title, dark, tone }) {
  return (
    <Card as="li" tone={dark ? 'navy' : 'surface'} className="flex aspect-project flex-col justify-between gap-6 p-card">
      <span className={cx('text-label tabular-nums', dark ? 'text-pop-yellow-mark' : toneText(tone))}>{String(number).padStart(2, '0')}</span>
      <h3 className="text-title">{title}</h3>
    </Card>
  );
}

/** layout "row" (hero steps) or "tall" (How It Works). */
export default function StepCard({ layout = 'row', ...props }) {
  return layout === 'tall' ? <TallStep {...props} /> : <RowStep {...props} />;
}
