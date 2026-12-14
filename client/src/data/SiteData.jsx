import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Skeleton, { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { api } from '../lib/api.js';

const SiteContext = createContext(null);
const KEY = 'shakrial-site-v2';
const REVALIDATE_AFTER = 30 * 1000;

const empty = { settings: {}, properties: [], projects: [], completedProjects: [], societies: [], team: [], services: [], faqs: [], partners: [], announcements: [] };

// Content saved at build time by scripts/snapshot.js (static-site deploys only).
// The glob is empty when the file does not exist, so dev and server builds still work.
const snapshotModule = Object.values(import.meta.glob('./snapshot.json', { eager: true, import: 'default' }))[0];
const snapshot = snapshotModule ? { ...empty, ...snapshotModule } : null;

function readCache() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : null;
  } catch {
    return null;
  }
}
function writeCache(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked: the site still works */
  }
}

/**
 * Stale-while-revalidate: shows the last copy from this browser (or, on a first visit,
 * the build-time snapshot) at once, then fetches
 * GET /api/site in the background and swaps in fresh content. Refetches when the tab
 * becomes visible again after 30 seconds.
 */
export function SiteDataProvider({ children }) {
  const [state, setState] = useState(() => {
    const initial = readCache() || snapshot;
    return initial ? { status: 'ready', data: initial } : { status: 'loading', data: empty };
  });
  const last = useRef(0);

  const load = useCallback(async () => {
    last.current = Date.now();
    try {
      const data = { ...empty, ...(await api('/site')) };
      writeCache(data);
      setState({ status: 'ready', data });
    } catch (error) {
      // Keep showing cached content if we have it
      setState((current) => (current.status === 'ready' ? current : { status: 'error', data: empty, error }));
    }
  }, []);

  useEffect(() => {
    load();
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - last.current > REVALIDATE_AFTER) load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [load]);

  if (state.status === 'error') {
    return (
      <main className="container-page flex min-h-hero-page flex-col items-start justify-center gap-4">
        <h1 className="text-h2">The site could not load</h1>
        <p className="text-muted">{state.error.message}</p>
        <Button onClick={load}>Try again</Button>
      </main>
    );
  }
  if (state.status === 'loading') return <PageSkeleton />;
  return <SiteContext.Provider value={{ ...state.data, reload: load }}>{children}</SiteContext.Provider>;
}

function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <div className="flex min-h-hero-page flex-col justify-end gap-4 bg-navy pb-12">
        <div className="container-page space-y-4">
          <Skeleton className="h-12 w-3/5 bg-navy-hover" />
          <Skeleton className="h-5 w-2/5 bg-navy-hover" />
        </div>
      </div>
      <div className="container-page grid gap-grid py-section md:grid-cols-2 lg:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}

export function useSite() {
  const value = useContext(SiteContext);
  if (!value) throw new Error('useSite must be used inside SiteDataProvider');
  return value;
}
