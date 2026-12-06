import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import Kbd from '../components/ui/Kbd.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { api } from '../lib/api.js';
import { cx } from '../lib/cx.js';
import { useAuth } from './AdminApp.jsx';
import PageTitle from './PageTitle.jsx';
import { Pill, Switch, isTyping } from './ui.jsx';

export default function ResourceList({ name, config }) {
  const { guard, toast, scheduleDelete } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const search = useRef(null);
  const main = config.columns.find((c) => c.main);
  const full = Boolean(config.max && items && items.length >= config.max);

  useEffect(() => {
    api(config.endpoint).catch(guard).then(setItems).catch((e) => setError(e.message));
  }, [config.endpoint, guard]);

  // Shortcuts: N new, / search
  useEffect(() => {
    const onKey = (event) => {
      if (isTyping(event) || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'n' && !full) { event.preventDefault(); navigate(`/admin/${name}/new`); }
      if (event.key === '/') { event.preventDefault(); search.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [name, navigate, full]);

  /** Optimistic: flips at once, rolls back if the server says no. */
  const toggleLive = async (item) => {
    const next = !item.published;
    setItems((list) => list.map((i) => (i.id === item.id ? { ...i, published: next } : i)));
    try {
      await api(`${config.endpoint}/${item.id}`, { method: 'PATCH', body: { published: next } }).catch(guard);
    } catch (e) {
      setItems((list) => list.map((i) => (i.id === item.id ? { ...i, published: item.published } : i)));
      toast({ message: e.issues?.[0]?.message || e.message, color: 'red' });
    }
  };

  const remove = (item) => {
    const index = items.findIndex((i) => i.id === item.id);
    setItems((list) => list.filter((i) => i.id !== item.id));
    scheduleDelete({
      label: main.value(item),
      url: `${config.endpoint}/${item.id}`,
      restore: () => setItems((list) => {
        const copy = [...(list ?? [])];
        copy.splice(Math.min(index, copy.length), 0, item);
        return copy;
      }),
    });
  };

  const shown = (items ?? []).filter((item) =>
    !query || config.columns.some((c) => String(c.value(item) ?? '').toLowerCase().includes(query.toLowerCase())));
  const live = (items ?? []).filter((i) => i.published).length;

  return (
    <div className="space-y-6">
      <PageTitle
        icon={config.icon}
        color={config.tone}
        title={config.title}
        sub={items ? `${items.length}${config.max ? ` of ${config.max}` : ''} total · ${live} live` : 'Loading…'}
      >
        <Button to={`/admin/${name}/new`} icon={Plus} size="sm" className={full ? 'pointer-events-none opacity-50' : undefined} aria-disabled={full || undefined}>
          Add {config.singular} <Kbd dark className="ml-1">N</Kbd>
        </Button>
      </PageTitle>
      {config.help && <p className="text-small text-muted">{config.help}</p>}
      {error && <p role="alert" className="text-error">{error}</p>}

      <div className="flex max-w-measure-heading items-center gap-2 border px-3">
        <Icon as={Search} className="text-muted" />
        <input ref={search} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter this list" aria-label={`Filter ${config.title}`}
          className="h-control-sm min-w-0 flex-1 bg-transparent text-small outline-none" />
        <Kbd>/</Kbd>
      </div>

      <div className="relative overflow-x-auto border">
        <table className="w-full text-left text-small">
          <thead className="border-b bg-surface text-muted">
            <tr>
              {config.columns.map((c) => <th key={c.label} scope="col" className={cx('px-4 py-2 font-medium', !c.main && 'hidden md:table-cell')}>{c.label}</th>)}
              <th scope="col" className="px-4 py-2 font-medium">Live</th>
              <th scope="col" className="px-4 py-2"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {!items && !error && Array.from({ length: 5 }, (_, i) => (
              <tr key={i} className="border-b last:border-0">
                <td colSpan={config.columns.length + 2} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
              </tr>
            ))}
            {items && !shown.length && (
              <tr><td colSpan={config.columns.length + 2} className="px-4 py-6 text-muted">{items.length ? 'Nothing matches.' : 'Nothing here yet.'}</td></tr>
            )}
            {shown.map((item) => {
              const status = config.status?.(item);
              return (
                <tr key={item.id} className="border-b last:border-0 hover:bg-surface">
                  {config.columns.map((c) => (
                    <td key={c.label} className={cx('px-4 py-2', c.main ? 'font-medium text-text' : 'hidden text-muted md:table-cell', c.numeric && 'tabular-nums')}>
                      {c.value(item)}
                      {c.main && status && <span className="ml-2"><Pill color={status.tone}>{status.label}</Pill></span>}
                    </td>
                  ))}
                  <td className="px-4 py-2"><Switch checked={item.published} onChange={() => toggleLive(item)} label={`Show ${main.value(item)} on website`} /></td>
                  <td className="px-2 py-1">
                    <div className="flex justify-end gap-1">
                      {config.publicPath && item.published && (
                        <a href={config.publicPath(item)} target="_blank" rel="noopener" aria-label="View on site" className="flex size-control-sm items-center justify-center text-pop-green hover:bg-white"><Icon as={ExternalLink} /></a>
                      )}
                      <Button to={`/admin/${name}/${item.id}`} size="sm" variant="outline" icon={Pencil} aria-label={`Edit ${main.value(item)}`}><span className="hidden md:inline">Edit</span></Button>
                      <button type="button" onClick={() => remove(item)} aria-label={`Delete ${main.value(item)}`}
                        className="flex size-control-sm items-center justify-center text-pop-red hover:bg-white">
                        <Icon as={Trash2} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
