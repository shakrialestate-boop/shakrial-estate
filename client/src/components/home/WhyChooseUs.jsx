import { BadgeCheck, Calendar, Check, Gem, HeartHandshake, MapPinned, ShieldCheck, UserRound } from 'lucide-react';
import Section from '../ui/Section.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import Card from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import IconChip from '../ui/IconChip.jsx';
import BlurImage from '../ui/BlurImage.jsx';
import BannerCard from '../cards/BannerCard.jsx';
import { heroPhotos, homePhotos, siteVisit, whyChooseUs } from '../../data/content.js';
import { useContact } from '../../hooks/useContact.js';
import { messages } from '../../lib/whatsapp.js';
import { cx } from '../../lib/cx.js';

function Copy({ title, text, icon, tone }) {
  return (
    <div className="space-y-3">
      <IconChip icon={icon} tone={tone} />
      <h3 className="text-h3">{title}</h3>
      <p className="max-w-measure text-muted">{text}</p>
    </div>
  );
}

/** Three tilted photo cards, the middle one picked out. */
function PhotoFan() {
  return (
    <div className="relative isolate flex items-center justify-center py-6" aria-hidden="true">
      <div className="-mr-4 aspect-project w-1/3 -rotate-6 overflow-hidden rounded-image shadow-raised">
        <BlurImage src={homePhotos.curved.url} className="size-full" />
      </div>
      <div className="relative z-sticky w-2/5">
        <div className="overflow-hidden rounded-image border border-pop-blue bg-white p-1 shadow-float">
          <BlurImage src={heroPhotos.main.url} blurhash={heroPhotos.main.blurhash} className="aspect-project rounded-image" />
        </div>
        <span className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-pill bg-blue px-3 py-1 text-small font-medium text-white">
          <Icon as={Check} />Right for you
        </span>
      </div>
      <div className="-ml-4 aspect-project w-1/3 rotate-6 overflow-hidden rounded-image shadow-raised">
        <BlurImage src={heroPhotos.second.url} blurhash={heroPhotos.second.blurhash} className="size-full" />
      </div>
    </div>
  );
}

/** Rings with people around a shield: guidance that stays with you. */
function Radar() {
  const people = [
    ['left-1/4 top-1/4', 'bg-blue'],
    ['right-4 top-1/4', 'bg-art-deep'],
    ['right-1/4 top-1/2', 'bg-blue-hover'],
    ['left-4 bottom-1/4', 'bg-art-deep'],
  ];
  return (
    <div className="relative aspect-portrait w-full overflow-hidden" aria-hidden="true">
      <svg viewBox="0 0 300 300" className="absolute inset-0 size-full fill-none stroke-border">
        {[60, 100, 140, 180].map((r) => <circle key={r} cx="150" cy="210" r={r} />)}
      </svg>
      <span className="absolute left-1/2 top-2/3 flex size-fab -translate-x-1/2 -translate-y-1/2 items-center justify-center text-blue">
        <Icon as={ShieldCheck} large />
      </span>
      {people.map(([place, tint]) => (
        <span key={place} className={cx('absolute flex size-control items-center justify-center rounded-pill border border-white text-white shadow-raised', tint, place)}>
          <Icon as={UserRound} />
          <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-pill bg-white text-pop-green"><Icon as={BadgeCheck} /></span>
        </span>
      ))}
    </div>
  );
}

export default function WhyChooseUs() {
  const url = useContact().wa(messages.siteVisit);
  const { trust, quality, satisfaction, local } = whyChooseUs;

  return (
    <Section>
      <SectionHeading title="Why Choose Us" eyebrow={{ text: 'Working since 2002', tone: 'green', icon: BadgeCheck }} />
      <div className="grid gap-grid md:grid-cols-2 lg:grid-cols-3">
        <Card className="flex flex-col justify-between gap-6 p-card">
          <PhotoFan />
          <Copy {...trust} icon={HeartHandshake} tone="blue" />
        </Card>

        <Card className="flex flex-col justify-between gap-6 overflow-hidden">
          <div className="px-card pt-card"><Copy {...quality} icon={Gem} tone="yellow" /></div>
          <div className="fade-corner ml-auto aspect-portrait w-2/3 self-end overflow-hidden rounded-br-card">
            <BlurImage src={homePhotos.wavy.url} alt={homePhotos.wavy.alt} className="size-full" />
          </div>
        </Card>

        <Card tone="outline" className="flex flex-col justify-between gap-6 overflow-hidden md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1">
          <div className="px-card pt-card"><Copy {...satisfaction} icon={ShieldCheck} tone="green" /></div>
          <Radar />
        </Card>

        <Card className="flex flex-col overflow-hidden md:col-span-2 md:flex-row md:justify-between">
          <div className="p-card md:w-3/5"><Copy {...local} icon={MapPinned} tone="red" /></div>
          <div className="aspect-property w-full overflow-hidden md:fade-edges md:ml-auto md:w-2/5 md:self-center">
            <BlurImage src={homePhotos.carport.url} alt={homePhotos.carport.alt} className="size-full" />
          </div>
        </Card>
      </div>

      <div className="mt-heading">
        <BannerCard
          title={siteVisit.title}
          text={siteVisit.text}
          action={url && <Button href={url} icon={Calendar}>Book a Site Visit</Button>}
        />
      </div>
    </Section>
  );
}
