import { CalendarCheck, Home, MapPin } from 'lucide-react';
import BlurImage from '../ui/BlurImage.jsx';
import Icon from '../ui/Icon.jsx';
import { heroPhotos } from '../../data/content.js';

/** Two framed photos with small fact chips (facts from the client form). */
const chips = [
  { icon: CalendarCheck, text: 'Since 2002', tone: 'text-pop-yellow', place: 'left-0 top-6' },
  { icon: Home, text: 'Buy · Sell · Rent · Build', tone: 'text-pop-green', place: 'bottom-6 right-6' },
];

export default function HeroPhotos() {
  return (
    <div className="relative mx-auto w-full pb-6 lg:pb-0">
      <BlurImage {...heroPhotos.main} src={heroPhotos.main.url} className="ml-auto aspect-portrait w-4/5 rounded-panel shadow-float" eager />
      <div className="absolute bottom-0 left-0 w-2/5 rounded-image bg-white p-1 shadow-float">
        <BlurImage src={heroPhotos.second.url} blurhash={heroPhotos.second.blurhash} alt={heroPhotos.second.alt} className="aspect-portrait rounded-image" eager />
      </div>
      {chips.map((chip) => (
        <p key={chip.text} className={`absolute hidden items-center gap-2 rounded-pill bg-white px-4 py-2 text-small text-text shadow-raised sm:flex ${chip.place}`}>
          <Icon as={chip.icon} className={chip.tone} />
          {chip.text}
        </p>
      ))}
    </div>
  );
}
