import { MapPin, MessageCircle, Phone, UserRound } from 'lucide-react';
import Card from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import CardMedia from './CardMedia.jsx';
import { absoluteUrl, telUrl } from '../../lib/links.js';
import { messages, whatsappUrl } from '../../lib/whatsapp.js';

export const kindLabels = { society: 'Society', sector: 'Sector' };
export const kindPlurals = { society: 'Societies', sector: 'Sectors' };

/**
 * A society or sector we deal in. "Contact Consultant" opens WhatsApp with that area's own
 * consultant (not the office number); the phone button calls them.
 */
export default function SocietyCard({ society }) {
  const { name, kind, location, photo, consultantName, consultantPhone } = society;
  const chat = whatsappUrl(consultantPhone, messages.society(name, absoluteUrl('/societies')));
  const call = telUrl(consultantPhone);

  return (
    <Card as="article" className="flex gap-3 p-inset md:flex-col md:gap-0">
      <CardMedia photo={photo} art="city" alt={name} ratio="aspect-portrait md:aspect-property" className="w-2/5 shrink-0 self-start md:w-full">
        <p className="absolute left-2 top-2 hidden min-h-badge items-center rounded-pill bg-white px-3 text-small text-pop-blue md:left-3 md:top-3 md:flex">
          {kindLabels[kind] ?? kindLabels.society}
        </p>
      </CardMedia>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1 md:gap-2 md:p-3">
        <p className="text-small text-pop-blue md:hidden">{kindLabels[kind] ?? kindLabels.society}</p>
        <h3 className="break-words text-title">{name}</h3>
        {location && <p className="flex items-center gap-1 text-small text-muted"><Icon as={MapPin} className="shrink-0 text-pop-red" />{location}</p>}
        <p className="flex items-center gap-1 text-small text-muted">
          <Icon as={UserRound} className="shrink-0 text-pop-green" />
          <span className="min-w-0 break-words">Consultant: <span className="text-text">{consultantName}</span></span>
        </p>
        <div className="mt-auto flex w-full gap-2 pt-1 md:pt-2">
          {chat && (
            <Button size="sm" href={chat} icon={MessageCircle} className="min-w-0 flex-1 whitespace-nowrap px-4">
              {/* Full label only where the card is wide enough for it on one line */}
              <span className="md:hidden lg:inline xl:hidden">Contact</span>
              <span className="hidden md:inline lg:hidden xl:inline">Contact Consultant</span>
            </Button>
          )}
          {call && (
            <a href={call} aria-label={`Call ${consultantName}, consultant for ${name}`}
              className="flex size-control-sm shrink-0 items-center justify-center rounded-pill border border-text transition-colors hover:bg-text hover:text-white">
              <Icon as={Phone} />
            </a>
          )}
        </div>
      </div>
    </Card>
  );
}
