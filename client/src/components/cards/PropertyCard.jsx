import { Link } from 'react-router-dom';
import { Bath, BedDouble, MapPin, Maximize, MessageCircle } from 'lucide-react';
import Card from '../ui/Card.jsx';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import CardMedia from './CardMedia.jsx';
import { useContact } from '../../hooks/useContact.js';
import { artForType, badgeFor, dateLabel, locationOf, priceLabel } from '../../lib/listings.js';
import { absoluteUrl, propertyPath } from '../../lib/links.js';
import { messages } from '../../lib/whatsapp.js';

/**
 * Listing card. Price first, as on Pakistani property portals.
 * Mobile: compact row (photo left). From md: photo on top.
 * detailed: adds ID, date and WhatsApp (Properties page).
 */
export default function PropertyCard({ property, detailed = false }) {
  const { ref, title, size, beds, baths, photos } = property;
  const { wa } = useContact();
  const path = propertyPath(property);
  const location = locationOf(property);
  const updated = dateLabel(property);
  const chat = detailed ? wa(messages.property(property, absoluteUrl(path))) : null;

  return (
    <Card as="article" interactive className="relative flex gap-3 p-inset md:flex-col md:gap-0">
      <CardMedia photo={photos?.[0]} art={artForType[property.type]} alt={title} ratio="aspect-portrait md:aspect-property" className="w-2/5 shrink-0 self-start md:w-full">
        <span className="absolute left-2 top-2 md:left-4 md:top-4"><Badge>{badgeFor(property)}</Badge></span>
      </CardMedia>

      <div className="flex min-w-0 flex-1 flex-col gap-1 md:gap-2 md:p-3">
        <p className="text-price tabular-nums">{priceLabel(property)}</p>
        <h3 className="line-clamp-2 text-title">
          <Link to={path} viewTransition className="after:absolute after:inset-0 after:rounded-card">{title}</Link>
        </h3>
        {location && <p className="flex items-center gap-1 text-small text-muted"><Icon as={MapPin} className="text-pop-red" /><span className="truncate">{location}</span></p>}
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-small tabular-nums text-muted">
          {typeof beds === 'number' && <span className="flex items-center gap-1"><Icon as={BedDouble} className="text-pop-blue" />{beds}</span>}
          {typeof baths === 'number' && <span className="flex items-center gap-1"><Icon as={Bath} className="text-pop-green" />{baths}</span>}
          {size && <span className="flex items-center gap-1"><Icon as={Maximize} className="text-pop-yellow" />{size}</span>}
        </p>
        {detailed && (
          <p className="text-small tabular-nums text-muted">
            {ref}{updated && <span className="hidden md:inline"> · Updated {updated}</span>}
          </p>
        )}
        {detailed && (
          <div className="relative z-sticky mt-auto flex gap-2 pt-2 md:gap-3">
            <Button to={path} size="sm" className="hidden flex-1 md:inline-flex" aria-label={`View details of ${title}`}>View Details</Button>
            {chat && <Button href={chat} size="sm" variant="outline" icon={MessageCircle} aria-label={`Ask about ${title} on WhatsApp`}><span className="md:inline">WhatsApp</span></Button>}
          </div>
        )}
      </div>
    </Card>
  );
}
