import PageHero from '../components/layout/PageHero.jsx';
import Section from '../components/ui/Section.jsx';
import Button from '../components/ui/Button.jsx';
import { useTitle } from '../hooks/useTitle.js';

export default function NotFound({ title = 'Page not found', backTo = '/', backLabel = 'Back to home' }) {
  useTitle(title);
  return (
    <>
      <PageHero title={title} />
      <Section>
        <Button to={backTo} variant="outline">{backLabel}</Button>
      </Section>
    </>
  );
}
