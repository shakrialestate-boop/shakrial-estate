import { ArrowRight, BadgeCheck } from 'lucide-react';
import Section from '../ui/Section.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import Button from '../ui/Button.jsx';
import CompletedProjectCard from '../cards/CompletedProjectCard.jsx';
import { projectsPage } from '../../data/content.js';
import { useSite } from '../../data/SiteData.jsx';

/** Completed projects ticked "Show on the home page" in the admin. Hidden when none are. */
export default function CompletedProjectsHome() {
  const picked = useSite().completedProjects.filter((p) => p.onHome);
  if (!picked.length) return null;
  return (
    <Section>
      <SectionHeading
        title={projectsPage.completed.title}
        text={projectsPage.completed.text}
        eyebrow={{ text: 'Delivered', tone: 'green', icon: BadgeCheck }}
        action={<Button to="/projects#completed" variant="outline" size="sm" iconAfter={ArrowRight}>View all</Button>}
      />
      <div className="grid gap-grid md:grid-cols-2 lg:grid-cols-3">
        {picked.slice(0, 3).map((project) => <CompletedProjectCard key={project.id} project={project} />)}
      </div>
    </Section>
  );
}
