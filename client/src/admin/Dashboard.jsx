import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Building2, HelpCircle, Landmark, LayoutDashboard, Plus, Users } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { api } from '../lib/api.js';
import { formatPkrShort } from '../lib/listings.js';
import { cx } from '../lib/cx.js';
import { useAuth } from './AdminApp.jsx';
import PageTitle from './PageTitle.jsx';
import { Pill, tone } from './ui.jsx';

export default function Dashboard() {
  const { guard } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/summary').catch(guard).then(setSummary).catch((e) => setError(e.message));
    api('/admin/properties').catch(guard).then((list) => setRecent(list.slice(0, 5))).catch(() => setRecent([]));
  }, [guard]);

  if (error) return <p className="text-error">{error}</p>;

  const warnings = summary ? [
    !summary.hasWhatsapp && { color: 'red', text: 'No WhatsApp number yet, so all enquiry forms and WhatsApp buttons are hidden on the site.', to: '/admin/settings', action: 'Add in Settings' },
    !summary.hasPhone && { color: 'yellow', text: 'No phone number yet, so Call buttons are hidden.', to: '/admin/settings', action: 'Add in Settings' },
    summary.samples > 0 && { color: 'red', text: `${summary.samples} SAMPLE listings are live. Delete them before launch (or run: npm run seed:demo:clear).`, to: '/admin/properties', action: 'Open Properties' },
    summary.draftProjects > 0 && { color: 'yellow', text: `${summary.draftProjects} project(s) are hidden drafts. Add a price or payment plan, then switch them live.`, to: '/admin/projects', action: 'Open Projects' },
  ].filter(Boolean) : [];

  const tiles = summary ? [
    ['Live properties', `${summary.published}`, `of ${summary.properties}`, '/admin/properties', Building2, 'blue'],
    ['Projects', `${summary.projects - summary.draftProjects}`, `live of ${summary.projects}`, '/admin/projects', Landmark, 'yellow'],
    ['Team members', `${summary.team}`, '', '/admin/team', Users, 'green'],
    ['FAQs', `${summary.faqs}`, `of ${summary.maxFaqs}`, '/admin/faqs', HelpCircle, 'red'],
  ] : [];

  return (
    <div className="space-y-8">
      <PageTitle icon={LayoutDashboard} color="navy" title="Overview" sub="What is live on the website">
        <div className="flex flex-wrap gap-2">
          <Button to="/admin/properties/new" size="sm" icon={Plus}>Property</Button>
          <Button to="/admin/projects" size="sm" variant="outline">Projects</Button>
        </div>
      </PageTitle>

      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {(summary ? tiles : Array.from({ length: 4 })).map((tile, i) => (
          <li key={tile?.[0] ?? i} className="relative border bg-white">
            {tile ? (
              <Link to={tile[3]} className="flex items-start justify-between gap-3 p-card hover:bg-surface">
                <span>
                  <span className="block text-small text-muted">{tile[0]}</span>
                  <span className="text-h2 tabular-nums">{tile[1]}</span>
                  {tile[2] && <span className="ml-2 text-small tabular-nums text-muted">{tile[2]}</span>}
                </span>
                <span className={cx('flex size-chip items-center justify-center', tone(tile[5]).soft, tone(tile[5]).text)}><Icon as={tile[4]} /></span>
                <span className={cx('absolute inset-x-0 top-0 h-1', tone(tile[5]).bar)} aria-hidden="true" />
              </Link>
            ) : (
              <div className="space-y-3 p-card"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-8 w-1/3" /></div>
            )}
          </li>
        ))}
      </ul>

      {warnings.length > 0 && (
        <section className="space-y-2">
          <h2 className="flex items-center gap-2 text-label"><Icon as={AlertTriangle} className="text-pop-yellow" />Before launch</h2>
          <ul className="border">
            {warnings.map((w) => (
              <li key={w.text} className="flex flex-col gap-3 border-b p-4 last:border-0 md:flex-row md:items-center md:justify-between">
                <p className="flex items-start gap-3 text-small"><span className={cx('mt-1 size-2 shrink-0', tone(w.color).bar)} aria-hidden="true" />{w.text}</p>
                <Button to={w.to} size="sm" variant="outline">{w.action}</Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-2">
        <h2 className="text-label">Recently updated properties</h2>
        <ul className="border">
          {!recent && Array.from({ length: 3 }, (_, i) => <li key={i} className="border-b p-4 last:border-0"><Skeleton className="h-4 w-2/3" /></li>)}
          {recent?.length === 0 && <li className="p-4 text-small text-muted">No properties yet.</li>}
          {recent?.map((p) => (
            <li key={p.id} className="border-b last:border-0">
              <Link to={`/admin/properties/${p.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4 text-small hover:bg-surface">
                <span className="tabular-nums text-muted">{p.ref}</span>
                <span className="flex-1 font-medium">{p.title}</span>
                <span className="tabular-nums">{typeof p.price === 'number' ? formatPkrShort(p.price) : 'On call'}</span>
                <Pill color={p.published ? 'green' : 'yellow'}>{p.published ? 'Live' : 'Hidden'}</Pill>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
