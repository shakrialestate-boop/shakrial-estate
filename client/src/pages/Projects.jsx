import { useSearchParams } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import PageHero from '../components/layout/PageHero.jsx';
import Section from '../components/ui/Section.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import Button from '../components/ui/Button.jsx';
import Chip from '../components/ui/Chip.jsx';
import StepFlow from '../components/project/StepFlow.jsx';
import ProjectFeature from '../components/project/ProjectFeature.jsx';
import PartnersBanner from '../components/project/PartnersBanner.jsx';
import ContactPanel from '../components/home/ContactPanel.jsx';
import { projectsPage } from '../data/content.js';
import { useSite } from '../data/SiteData.jsx';
import { useContact } from '../hooks/useContact.js';
import { messages } from '../lib/whatsapp.js';
import { useTitle } from '../hooks/useTitle.js';

export default function Projects() {
  useTitle('Projects');
  const { projects } = useSite();
  const [params, setParams] = useSearchParams();
  const selected = projects.find((p) => p.slug === params.get('project'))?.slug ?? '';
  const visible = selected ? projects.filter((p) => p.slug === selected) : projects;
  const select = (slug) => setParams(slug ? { project: slug } : {}, { replace: true });
  const chat = useContact().wa(messages.general);
  const { enquiry, howItWorks } = projectsPage;

  return (
    <>
      <PageHero title={projectsPage.title} text={projectsPage.text} art="tower">
        <Button variant="primary" to="#contact">Get Payment Plan</Button>
        {chat && <Button variant="outline" href={chat} icon={MessageCircle}>WhatsApp Us</Button>}
      </PageHero>

      <Section>
        {projects.length > 0 ? (
          <>
            {projects.length > 1 && (
              <div role="group" aria-label="Choose a project" className="-mx-gutter mb-heading flex gap-2 overflow-x-auto px-gutter md:mx-0 md:flex-wrap md:px-0">
                <Chip active={!selected} onClick={() => select('')}>All Projects</Chip>
                {projects.map((p) => <Chip key={p.id} active={selected === p.slug} onClick={() => select(p.slug)}>{p.name}</Chip>)}
              </div>
            )}
            <div className="space-y-grid">
              {visible.map((project) => (
                <ProjectFeature key={project.id} project={project} reversed={projects.indexOf(project) % 2 === 1} />
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-card bg-surface p-panel text-center">
            <p>Project details are being added. Contact us for prices and payment plans.</p>
          </div>
        )}
      </Section>

      <PartnersBanner />

      <Section>
        <SectionHeading title="How It Works" />
        <StepFlow steps={howItWorks} />
      </Section>

      <ContactPanel copy={enquiry} intro="Hello, please share the price or payment plan." />
    </>
  );
}
