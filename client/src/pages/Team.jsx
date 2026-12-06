import { Users } from 'lucide-react';
import PageHero from '../components/layout/PageHero.jsx';
import CtaPanel from '../components/layout/CtaPanel.jsx';
import Section from '../components/ui/Section.jsx';
import TeamGrid from '../components/team/TeamGrid.jsx';
import { teamPage } from '../data/content.js';
import { useSite } from '../data/SiteData.jsx';
import { useTitle } from '../hooks/useTitle.js';

export default function Team() {
  useTitle('Team');
  const { team } = useSite();
  return (
    <>
      <PageHero title={teamPage.title} text={teamPage.text} art="city" eyebrow={{ text: 'Meet the people', icon: Users }} />
      <Section>
        {team.length ? <TeamGrid team={team} /> : <p className="text-muted">Team profiles are being added.</p>}
      </Section>
      <CtaPanel />
    </>
  );
}
