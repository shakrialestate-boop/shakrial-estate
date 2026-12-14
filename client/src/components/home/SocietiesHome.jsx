import { ArrowRight, MapPinned } from 'lucide-react';
import Section from '../ui/Section.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import Button from '../ui/Button.jsx';
import SocietyCard from '../cards/SocietyCard.jsx';
import { societiesPage } from '../../data/content.js';
import { useSite } from '../../data/SiteData.jsx';

/** The first societies and sectors (lowest order first). Hidden when none are added. */
export default function SocietiesHome() {
  const { societies } = useSite();
  if (!societies.length) return null;
  const more = societies.length > societiesPage.homeLimit;
  return (
    <Section>
      <SectionHeading
        title={societiesPage.homeTitle}
        text={societiesPage.text}
        eyebrow={{ text: 'Where we deal', tone: 'blue', icon: MapPinned }}
        action={<Button to="/societies" variant="outline" size="sm" iconAfter={ArrowRight}>{more ? `View all ${societies.length}` : 'View all'}</Button>}
      />
      <div className="grid gap-3 md:grid-cols-2 md:gap-grid lg:grid-cols-3">
        {societies.slice(0, societiesPage.homeLimit).map((society) => <SocietyCard key={society.id} society={society} />)}
      </div>
    </Section>
  );
}
