import { ArrowRight, Building2, Users } from 'lucide-react';
import PageHero from '../components/layout/PageHero.jsx';
import CtaPanel from '../components/layout/CtaPanel.jsx';
import Section from '../components/ui/Section.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import StatCard from '../components/cards/StatCard.jsx';
import TeamGrid from '../components/team/TeamGrid.jsx';
import { tones } from '../components/ui/IconChip.jsx';
import OfficeCard from '../components/cards/OfficeCard.jsx';
import BlurImage from '../components/ui/BlurImage.jsx';
import WhyChooseUs from '../components/home/WhyChooseUs.jsx';
import PartnersBanner from '../components/project/PartnersBanner.jsx';
import { aboutPage, heroPhotos } from '../data/content.js';
import { useSite } from '../data/SiteData.jsx';
import { useTitle } from '../hooks/useTitle.js';

export default function About() {
  useTitle('About');
  const { settings, team } = useSite();
  const { aboutText, stats = [], owner = {}, offices = [], tagline } = settings;

  return (
    <>
      <PageHero title={aboutPage.title} text={tagline}>
        <Button variant="primary" to={offices.length ? '#offices' : '/contact'}>Visit Our Office</Button>
      </PageHero>

      {aboutText && (
        <Section>
          <div className="grid items-center gap-grid lg:grid-cols-2">
            <div className="space-y-6">
              <p className="flex items-center gap-2 text-label text-pop-yellow"><Building2 className="size-icon" strokeWidth={1.5} aria-hidden="true" />Since 2002</p>
              <h2 className="text-h2">{aboutPage.introTitle}</h2>
              <p className="max-w-measure whitespace-pre-line text-muted">{aboutText}</p>
            </div>
            <BlurImage src={heroPhotos.second.url} blurhash={heroPhotos.second.blurhash} alt={heroPhotos.second.alt} className="aspect-property rounded-panel" />
          </div>
        </Section>
      )}

      {stats.length > 0 && (
        <Section>
          <div className="grid gap-grid md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => <StatCard key={stat.label} {...stat} tone={tones[i % tones.length]} dark={i === stats.length - 1} />)}
          </div>
        </Section>
      )}

      <WhyChooseUs />

      {owner.message && (
        <Section>
          <Card className="grid gap-inset overflow-hidden p-inset md:grid-cols-3">
            <div className="aspect-portrait overflow-hidden rounded-image bg-art-sky">
              {owner.photo?.url && <img src={owner.photo.url} alt={owner.name} className="size-full object-cover" />}
            </div>
            <div className="flex flex-col justify-center gap-6 p-card md:col-span-2">
              <p className="text-label text-pop-red">A Message from Our Owner</p>
              <p className="whitespace-pre-line text-h3">{owner.message}</p>
              {owner.name && (
                <div>
                  <p className="font-medium">{owner.name}</p>
                  {owner.title && <p className="text-small text-muted">{owner.title}</p>}
                </div>
              )}
            </div>
          </Card>
        </Section>
      )}

      {team.length > 0 && (
        <Section id="team">
          <SectionHeading
            title={aboutPage.teamTitle}
            eyebrow={{ text: 'Our team', tone: 'green', icon: Users }}
            action={<Button to="/team" variant="outline" size="sm" iconAfter={ArrowRight}>Meet the whole team</Button>}
          />
          <TeamGrid team={team.slice(0, aboutPage.teamPreview)} tabs={false} />
        </Section>
      )}

      {offices.length > 0 && (
        <Section id="offices">
          <SectionHeading title={aboutPage.officesTitle} eyebrow={{ text: 'Come and see us', tone: 'red' }} />
          <ul className="grid gap-grid md:grid-cols-2 lg:grid-cols-3">
            {offices.map((office, i) => <OfficeCard key={`${office.name}-${i}`} office={office} index={i} />)}
          </ul>
        </Section>
      )}

      <PartnersBanner />
      <CtaPanel />
    </>
  );
}
