import { Clock, MapPin, Phone } from 'lucide-react';
import Card from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import { safeUrl, telUrl } from '../../lib/links.js';
import { socialLabel } from '../../lib/social.js';

export default function OfficeCard({ office, index }) {
  const map = safeUrl(office.mapUrl);
  const socials = (office.socials ?? []).filter((s) => safeUrl(s.url));
  return (
    <Card as="li" tone="outline" className="flex flex-col justify-between gap-6 p-card">
      <div className="space-y-3">
        <h3 className="text-h3">{office.name || `Office ${index + 1}`}</h3>
        {office.address && <p className="flex gap-2 text-muted"><Icon as={MapPin} className="mt-1" />{office.address}</p>}
        {office.timings && <p className="flex gap-2 text-muted"><Icon as={Clock} className="mt-1" />{office.timings}</p>}
        {office.phone && <p className="flex gap-2"><Icon as={Phone} className="mt-1 text-muted" /><a href={telUrl(office.phone)} className="hover:text-blue">{office.phone}</a></p>}
      </div>
      <div className="space-y-4">
        {socials.length > 0 && (
          <ul aria-label={`${office.name || 'Office'} on social media`} className="flex flex-wrap gap-2">
            {socials.map((s, i) => (
              <li key={`${s.platform}-${i}`}>
                <Button href={s.url} size="sm" variant="outline">{socialLabel(s.platform)}</Button>
              </li>
            ))}
          </ul>
        )}
        {map && <Button href={map} size="sm" className="self-start">View on Map</Button>}
      </div>
    </Card>
  );
}
