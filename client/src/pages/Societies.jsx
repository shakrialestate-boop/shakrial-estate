import { useState } from 'react';
import { MapPinned, Search } from 'lucide-react';
import PageHero from '../components/layout/PageHero.jsx';
import CtaPanel from '../components/layout/CtaPanel.jsx';
import Section from '../components/ui/Section.jsx';
import Chip from '../components/ui/Chip.jsx';
import Icon from '../components/ui/Icon.jsx';
import SocietyCard, { kindLabels, kindPlurals } from '../components/cards/SocietyCard.jsx';
import { societiesPage } from '../data/content.js';
import { useSite } from '../data/SiteData.jsx';
import { useTitle } from '../hooks/useTitle.js';

const SEARCH_FROM = 9; // the search box shows once the list is long enough to need it

export default function Societies() {
  useTitle('Societies & Sectors');
  const { societies } = useSite();
  const [kind, setKind] = useState('');
  const [query, setQuery] = useState('');
  const kinds = Object.keys(kindLabels).filter((k) => societies.some((s) => (s.kind || 'society') === k));
  const q = query.trim().toLowerCase();
  const shown = societies.filter((s) =>
    (!kind || (s.kind || 'society') === kind)
    && (!q || [s.name, s.location, s.consultantName].some((v) => v?.toLowerCase().includes(q))));

  return (
    <>
      <PageHero title={societiesPage.title} text={societiesPage.text} eyebrow={{ text: 'Where we deal', icon: MapPinned }} />
      <Section>
        {societies.length === 0 ? (
          <div className="rounded-card bg-surface p-panel text-center">
            <p>{societiesPage.empty}</p>
          </div>
        ) : (
          <>
            {(kinds.length > 1 || societies.length >= SEARCH_FROM) && (
              <div className="mb-heading flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                {kinds.length > 1 ? (
                  <div role="group" aria-label="Show societies or sectors" className="flex flex-wrap gap-2">
                    <Chip active={!kind} onClick={() => setKind('')}>All</Chip>
                    {kinds.map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{kindPlurals[k]}</Chip>)}
                  </div>
                ) : <span />}
                {societies.length >= SEARCH_FROM && (
                  <label className="relative block md:w-80">
                    <span className="sr-only">Search societies and sectors</span>
                    <Icon as={Search} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search by name or area"
                      className="h-control w-full rounded-pill border border-border-strong bg-white pl-12 pr-6 text-body text-text placeholder:text-muted"
                    />
                  </label>
                )}
              </div>
            )}
            {shown.length ? (
              <div className="grid gap-3 md:grid-cols-2 md:gap-grid lg:grid-cols-3">
                {shown.map((society) => <SocietyCard key={society.id} society={society} />)}
              </div>
            ) : (
              <p className="text-muted" aria-live="polite">Nothing matches “{query}”. Try another name, or contact us and we will help.</p>
            )}
          </>
        )}
      </Section>
      <CtaPanel />
    </>
  );
}
