import { useParams } from 'react-router-dom';
import { Check, Home, Ruler } from 'lucide-react';
import PageHero from '../components/layout/PageHero.jsx';
import WhatsAppFab from '../components/layout/WhatsAppFab.jsx';
import Section from '../components/ui/Section.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import FactTile from '../components/ui/FactTile.jsx';
import FeatureList from '../components/ui/FeatureList.jsx';
import Gallery from '../components/ui/Gallery.jsx';
import ProjectCard from '../components/cards/ProjectCard.jsx';
import ProjectActions from '../components/project/ProjectActions.jsx';
import ContactPanel from '../components/home/ContactPanel.jsx';
import NotFound from './NotFound.jsx';
import { projectsPage } from '../data/content.js';
import { useSite } from '../data/SiteData.jsx';
import { absoluteUrl, projectPath } from '../lib/links.js';
import { messages } from '../lib/whatsapp.js';
import { useTitle } from '../hooks/useTitle.js';

export default function ProjectDetail() {
  const { id } = useParams();
  const { projects } = useSite();
  const project = projects.find((item) => item.slug === id);
  useTitle(project?.name ?? 'Project not found');
  if (!project) return <NotFound title="Project not found" backTo="/projects" backLabel="All projects" />;

  const { name, status, location, price, paymentPlan = [], unitTypes, sizes, amenities, description, photos } = project;
  const others = projects.filter((item) => item.id !== project.id);
  const message = messages.project(name, absoluteUrl(projectPath(project)));

  return (
    <>
      <PageHero title={name} text={location} photo={photos?.[0]} art="tower">
        {status && <span className="flex min-h-badge items-center rounded-pill border bg-white px-4 text-small text-text">{status}</span>}
      </PageHero>

      <Section>
        <div className="grid gap-grid lg:grid-cols-3">
          <div className="min-w-0 space-y-heading lg:col-span-2">
            <Gallery key={project.slug} photos={photos} title={name} art="tower" />
            {description && (
              <div className="space-y-3">
                <h2 className="text-h3">About the project</h2>
                <p className="max-w-measure whitespace-pre-line text-muted">{description}</p>
              </div>
            )}
            {paymentPlan.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-h3">Payment plan</h2>
                <ul className="divide-y rounded-card border px-card">
                  {paymentPlan.map((line) => <li key={line} className="py-4">{line}</li>)}
                </ul>
              </div>
            )}
            <FeatureList title="Unit types" items={unitTypes} icon={Home} tone="blue" />
            <FeatureList title="Sizes" items={sizes} icon={Ruler} tone="yellow" />
            <FeatureList title="Amenities" items={amenities} icon={Check} tone="green" />
          </div>

          <aside aria-label="Price and contact" className="order-first lg:order-none">
            <Card className="space-y-6 p-card lg:sticky lg:top-header">
              {price ? (
                <div>
                  <p className="text-small text-muted">Price</p>
                  <p className="break-words text-h3">{price}</p>
                </div>
              ) : (
                <div>
                  <p className="text-small text-muted">Payment plan</p>
                  <p className="break-words text-h3">{paymentPlan[0]}</p>
                </div>
              )}
              <dl className="space-y-3">
                <FactTile label="Status" value={status} />
                <FactTile label="Location" value={location} />
              </dl>
              <ProjectActions project={project} />
            </Card>
          </aside>
        </div>
      </Section>

      {others.length > 0 && (
        <Section>
          <SectionHeading title="Other Projects" action={<Button to="/projects" variant="outline" size="sm">View all projects</Button>} />
          <div className="grid gap-grid md:grid-cols-2 lg:grid-cols-3">
            {others.slice(0, 3).map((item) => <ProjectCard key={item.id} project={item} />)}
          </div>
        </Section>
      )}

      <ContactPanel copy={projectsPage.enquiry} intro={message} />
      <WhatsAppFab message={message} />
    </>
  );
}
