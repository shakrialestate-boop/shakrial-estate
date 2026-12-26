import { CalendarCheck, FileText, HardHat, Home, KeyRound, Sparkles, Tag } from 'lucide-react';
import PageHero from '../components/layout/PageHero.jsx';
import Section from '../components/ui/Section.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import Card from '../components/ui/Card.jsx';
import IconChip, { tones } from '../components/ui/IconChip.jsx';
import StepFlow from '../components/project/StepFlow.jsx';
import { projectsPage, servicesIntro } from '../data/content.js';
import { useSite } from '../data/SiteData.jsx';
import { useTitle } from '../hooks/useTitle.js';

/** Picks an icon from the service title, so new services in admin get one too. */
const iconFor = (title) => {
  const t = title.toLowerCase();
  if (/rent/.test(t)) return KeyRound;
  if (/sell|sale/.test(t)) return Tag;
  if (/buy/.test(t)) return Home;
  if (/paper|document|legal/.test(t)) return FileText;
  if (/visit/.test(t)) return CalendarCheck;
  if (/build|construct|project/.test(t)) return HardHat;
  return Sparkles;
};

export default function Services() {
  useTitle('Services');
  const { services } = useSite();
  return (
    <>
      <PageHero title={servicesIntro.title} text={servicesIntro.text} art="villa" />

      {services.length > 0 && (
        <Section>
          <ul className="grid gap-3 md:grid-cols-2 md:gap-grid lg:grid-cols-3">
            {services.map((service, i) => (
              <Card as="li" key={service.id} tone={i % 3 === 1 ? 'outline' : 'surface'} className="flex gap-4 p-card md:flex-col">
                <IconChip icon={iconFor(service.title)} tone={tones[i % tones.length]} on={i % 3 === 1 ? 'white' : 'surface'} />
                <div className="space-y-2">
                  <h2 className="text-title">{service.title}</h2>
                  {service.description && <p className="text-small text-muted md:text-body">{service.description}</p>}
                </div>
              </Card>
            ))}
          </ul>
        </Section>
      )}

      <Section>
        <SectionHeading title="How It Works" />
        <StepFlow steps={projectsPage.howItWorks} />
      </Section>

    </>
  );
}
