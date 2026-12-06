import Icon from './Icon.jsx';
import { toneText } from './IconChip.jsx';

/** Titled grid of short items. Hidden when the list is empty. */
export default function FeatureList({ title, items = [], icon, tone = 'blue' }) {
  const list = items.filter(Boolean);
  if (!list.length) return null;
  return (
    <div className="space-y-4">
      <h2 className="text-h3">{title}</h2>
      <ul className="grid gap-3 md:grid-cols-2">
        {list.map((item) => (
          <li key={item} className="flex min-h-control-sm items-center gap-3 rounded-image bg-surface px-4 py-2 text-small md:text-body">
            {icon && <Icon as={icon} className={toneText(tone)} />}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
