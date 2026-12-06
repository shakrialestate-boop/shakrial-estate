import PageHero from '../components/layout/PageHero.jsx';
import Section from '../components/ui/Section.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import ProjectActions from '../components/project/ProjectActions.jsx';
import { useSite } from '../data/SiteData.jsx';
import { projectPath } from '../lib/links.js';
import { useTitle } from '../hooks/useTitle.js';

export default function PaymentPlans() {
  useTitle('Payment Plans');
  const { projects } = useSite();
  return (
    <>
      <PageHero title="Payment Plans" text="Prices and payment plans for our projects." art="tower" />
      <Section>
        {projects.length ? (
          <ul className="grid gap-grid lg:grid-cols-2">
            {projects.map((project) => (
              <Card as="li" key={project.id} className="flex flex-col gap-5 p-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="text-h3">{project.name}</h2>
                  <Button to={projectPath(project)} variant="outline" size="sm">View Project</Button>
                </div>
                {project.price && <p><span className="text-small text-muted">Price </span><span className="font-medium">{project.price}</span></p>}
                {project.paymentPlan?.length > 0 && (
                  <ul className="divide-y rounded-image bg-white px-4">
                    {project.paymentPlan.map((line) => <li key={line} className="py-3">{line}</li>)}
                  </ul>
                )}
                <div className="mt-auto"><ProjectActions project={project} /></div>
              </Card>
            ))}
          </ul>
        ) : (
          <p className="text-muted">Payment plans are being added.</p>
        )}
      </Section>
    </>
  );
}
