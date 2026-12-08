import { Mail, Phone } from 'lucide-react';
import PageHero from '../components/layout/PageHero.jsx';
import ContactPanel from '../components/home/ContactPanel.jsx';
import Section from '../components/ui/Section.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import Button from '../components/ui/Button.jsx';
import OfficeCard from '../components/cards/OfficeCard.jsx';
import { contact } from '../data/content.js';
import { useSite } from '../data/SiteData.jsx';
import { telUrl } from '../lib/links.js';
import { useTitle } from '../hooks/useTitle.js';

export default function Contact() {
  useTitle('Contact');
  const { phones = [], emails = [], offices = [] } = useSite().settings;
  return (
    <>
      <PageHero title="Contact Us" text={contact.text} art="villa">
        {phones.map((p) => <Button key={p} variant="primary" href={telUrl(p)} icon={Phone}>{p}</Button>)}
        {/* Long addresses must not push past a phone screen: smaller on phones, and may wrap */}
        {emails.map((e) => (
          <Button key={e} variant="outline" href={`mailto:${e}`} icon={Mail}
            className="max-w-full max-sm:px-5 max-sm:text-small [&>span]:min-w-0 [&>span]:break-all [&>span]:leading-tight">
            {e}
          </Button>
        ))}
      </PageHero>
      <div className="pt-section"><ContactPanel /></div>
      {offices.length > 0 && (
        <Section id="offices">
          <SectionHeading title="Our Offices" />
          <ul className="grid gap-grid md:grid-cols-2 lg:grid-cols-3">
            {offices.map((office, i) => <OfficeCard key={`${office.name}-${i}`} office={office} index={i} />)}
          </ul>
        </Section>
      )}
    </>
  );
}
