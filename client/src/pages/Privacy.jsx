import PageHero from '../components/layout/PageHero.jsx';
import Section from '../components/ui/Section.jsx';
import { useSite } from '../data/SiteData.jsx';
import { useTitle } from '../hooks/useTitle.js';

export default function Privacy() {
  useTitle('Privacy Policy');
  const { privacyText } = useSite().settings;
  return (
    <>
      <PageHero title="Privacy Policy" art="city" />
      <Section>
        <div className="max-w-measure whitespace-pre-line text-muted">
          {privacyText || 'The privacy policy will be published here.'}
        </div>
      </Section>
    </>
  );
}
