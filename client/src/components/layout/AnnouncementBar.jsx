import { useState } from 'react';
import { X } from 'lucide-react';
import Icon from '../ui/Icon.jsx';
import { useSite } from '../../data/SiteData.jsx';
import { safeUrl } from '../../lib/links.js';

const KEY = 'shakrial-announcement-hidden';
const read = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };

/** First published announcement from admin. Can be closed for this visit. */
export default function AnnouncementBar() {
  const { announcements } = useSite();
  const item = announcements[0];
  const [hidden, setHidden] = useState(() => read() === item?.id);
  if (!item || hidden) return null;
  const link = safeUrl(item.linkUrl);
  const close = () => {
    setHidden(true);
    try { sessionStorage.setItem(KEY, item.id); } catch { /* storage unavailable */ }
  };

  return (
    <div className="on-dark bg-navy text-white">
      <div className="container-page flex min-h-announcement items-center justify-center gap-3 py-2 text-small">
        <p className="text-center">
          {item.text}
          {link && item.linkLabel && (
            <a href={link} className="ml-2 font-medium text-accent-on-dark underline">{item.linkLabel}</a>
          )}
        </p>
        <button type="button" onClick={close} aria-label="Close announcement" className="flex size-control-sm shrink-0 items-center justify-center rounded-pill">
          <Icon as={X} />
        </button>
      </div>
    </div>
  );
}
