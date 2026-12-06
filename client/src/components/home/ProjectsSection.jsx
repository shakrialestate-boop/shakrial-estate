import { Building2 } from 'lucide-react';
import Section from '../ui/Section.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import Button from '../ui/Button.jsx';
import ProjectCard from '../cards/ProjectCard.jsx';
import BannerCard from '../cards/BannerCard.jsx';
import { servicesIntro } from '../../data/content.js';
import { useSite } from '../../data/SiteData.jsx';

export default function ProjectsSection() {
  const { projects } = useSite();
  return (
    <Section>
      {projects.length > 0 && (
        <>
          <SectionHeading title="Modern Living and Business Addresses" eyebrow={{ text: 'Our projects', tone: 'yellow', icon: Building2 }} />
          <div className="mb-heading grid gap-grid md:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 3).map((project) => <ProjectCard key={project.id} project={project} />)}
          </div>
        </>
      )}
      <BannerCard level="h2" title={servicesIntro.title} text={servicesIntro.text} action={<Button to="/services">See More</Button>} />
    </Section>
  );
}
