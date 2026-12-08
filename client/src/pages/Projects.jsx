import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import PageHero from '../components/layout/PageHero.jsx';
import Section from '../components/ui/Section.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import Button from '../components/ui/Button.jsx';
import StepFlow from '../components/project/StepFlow.jsx';
import ProjectFeature from '../components/project/ProjectFeature.jsx';
import CompletedProjectCard from '../components/cards/CompletedProjectCard.jsx';
import PartnersBanner from '../components/project/PartnersBanner.jsx';
import ContactPanel from '../components/home/ContactPanel.jsx';
import { projectsPage } from '../data/content.js';
import { useSite } from '../data/SiteData.jsx';
import { useContact } from '../hooks/useContact.js';
import { messages } from '../lib/whatsapp.js';
import { useTitle } from '../hooks/useTitle.js';

export default function Projects() {
  useTitle('Projects');
  const { projects, completedProjects } = useSite();
  const [params] = useSearchParams();
  const linked = params.get('project');
  // Project links (?project=slug) scroll to that project instead of filtering the list.
  // Waits two frames so it runs after the layout's own scroll-to-top for new pages.
  useEffect(() => {
    if (!linked || !projects.length) return undefined;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => document.getElementById(`project-${linked}`)?.scrollIntoView({ block: 'start' }));
    });
    return () => cancelAnimationFrame(frame);
  }, [linked, projects.length]);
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
          <div className="space-y-grid">
            {projects.map((project, i) => (
              <ProjectFeature key={project.id} project={project} reversed={i % 2 === 1} />
            ))}
          </div>
        ) : (
          <div className="rounded-card bg-surface p-panel text-center">
            <p>Project details are being added. Contact us for prices and payment plans.</p>
          </div>
        )}
      </Section>

      {completedProjects.length > 0 && (
        <Section id="completed" className="scroll-mt-header">
          <SectionHeading title={projectsPage.completed.title} text={projectsPage.completed.text} />
          <div className="grid gap-grid md:grid-cols-2 lg:grid-cols-3">
            {completedProjects.map((project) => <CompletedProjectCard key={project.id} project={project} />)}
          </div>
        </Section>
      )}

      <PartnersBanner />

      <Section>
        <SectionHeading title="How It Works" />
        <StepFlow steps={howItWorks} />
      </Section>

      <ContactPanel copy={enquiry} intro="Hello, please share the price or payment plan." />
    </>
  );
}
