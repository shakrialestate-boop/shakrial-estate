import Icon from '../components/ui/Icon.jsx';
import { cx } from '../lib/cx.js';
import { tone } from './ui.jsx';

export default function PageTitle({ icon, color = 'blue', title, sub, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        {icon && <span className={cx('flex size-chip items-center justify-center', tone(color).soft, tone(color).text)}><Icon as={icon} /></span>}
        <div>
          <h1 className="text-h3">{title}</h1>
          {sub && <p className="text-small text-muted">{sub}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}
