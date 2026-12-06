import { MapPin, UserRound } from 'lucide-react';
import Card from '../ui/Card.jsx';
import Icon from '../ui/Icon.jsx';
import BlurImage from '../ui/BlurImage.jsx';

export default function TeamCard({ member }) {
  return (
    <Card as="li" className="p-inset">
      <div className="flex aspect-team items-center justify-center overflow-hidden rounded-image bg-art-sky text-white">
        {member.photo?.url
          ? <BlurImage src={member.photo.url} blurhash={member.photo.blurhash} alt={member.name} className="size-full" />
          : <Icon as={UserRound} large />}
      </div>
      <div className="space-y-1 p-2 md:p-3">
        <h3 className="text-title">{member.name}</h3>
        {member.designation && <p className="text-small text-pop-blue">{member.designation}</p>}
        {member.city && <p className="flex items-center gap-1 text-small text-muted"><Icon as={MapPin} className="text-pop-red" />{member.city}</p>}
      </div>
    </Card>
  );
}
