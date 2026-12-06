import Card from '../ui/Card.jsx';
import { toneText } from '../ui/IconChip.jsx';
import { cx } from '../../lib/cx.js';

export default function StatCard({ value, label, dark = false, tone = 'blue' }) {
  if (!value) return null;
  return (
    <Card tone={dark ? 'navy' : 'surface'} className="flex flex-col justify-center gap-1 p-card">
      <span className={cx('text-h2 tabular-nums', dark ? 'text-white' : toneText(tone))}>{value}</span>
      <span className={cx('text-small', dark ? 'text-on-dark-muted' : 'text-muted')}>{label}</span>
    </Card>
  );
}
