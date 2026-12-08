import { useState } from 'react';
import { BadgeCheck, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import Card from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import CardMedia from './CardMedia.jsx';
import { cx } from '../../lib/cx.js';
import { safeUrl } from '../../lib/links.js';
import { socialLabel } from '../../lib/social.js';

const arrow = 'absolute top-1/2 flex size-control-sm -translate-y-1/2 items-center justify-center rounded-pill bg-white text-text shadow-raised';

/**
 * A finished project, shown for trust. It has no page of its own, so the card is not a link;
 * when there are several photos, arrows on the photo step through them.
 */
export default function CompletedProjectCard({ project }) {
  const { name, location, completedIn, description, photos = [] } = project;
  const socials = (project.socials ?? []).filter((s) => safeUrl(s.url));
  const [index, setIndex] = useState(0);
  const many = photos.length > 1;
  const move = (step) => setIndex((current) => (current + step + photos.length) % photos.length);

  return (
    <Card as="article" className="flex flex-col gap-3 p-inset">
      <CardMedia key={photos[index]?.url} photo={photos[index]} art="tower" alt={`${name}, photo ${index + 1}`} ratio="aspect-project">
        <p className="absolute left-3 top-3 flex min-h-badge items-center gap-1 rounded-pill bg-white px-3 text-small text-pop-green">
          <Icon as={BadgeCheck} />Completed{completedIn && ` · ${completedIn}`}
        </p>
        {many && (
          <>
            <button type="button" aria-label={`Previous photo of ${name}`} onClick={() => move(-1)} className={cx(arrow, 'left-3')}><Icon as={ChevronLeft} /></button>
            <button type="button" aria-label={`Next photo of ${name}`} onClick={() => move(1)} className={cx(arrow, 'right-3')}><Icon as={ChevronRight} /></button>
            <p aria-live="polite" className="absolute bottom-3 right-3 flex min-h-badge items-center rounded-pill bg-white px-3 text-small tabular-nums">
              {index + 1} / {photos.length}
            </p>
          </>
        )}
      </CardMedia>
      <div className="space-y-2 md:px-3 md:pb-3">
        <h3 className="text-title">{name}</h3>
        {location && <p className="flex items-center gap-1 text-small text-muted"><Icon as={MapPin} className="text-pop-red" />{location}</p>}
        {description && <p className="whitespace-pre-line text-small text-muted">{description}</p>}
      </div>
      {socials.length > 0 && (
        <ul aria-label={`${name} on social media`} className="mt-auto flex flex-wrap gap-2 md:px-3 md:pb-3">
          {socials.map((s, i) => (
            <li key={`${s.platform}-${i}`}><Button href={s.url} size="sm" variant="outline">{socialLabel(s.platform)}</Button></li>
          ))}
        </ul>
      )}
    </Card>
  );
}
