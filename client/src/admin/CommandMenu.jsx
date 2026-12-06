import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, ExternalLink, LayoutDashboard, LogOut, Plus, Search, Settings, UserCog } from 'lucide-react';
import Icon from '../components/ui/Icon.jsx';
import Kbd from '../components/ui/Kbd.jsx';
import { api } from '../lib/api.js';
import { cx } from '../lib/cx.js';
import { resources } from './resources.js';
import { tone } from './ui.jsx';

const staticItems = (logout) => [
  { group: 'Go to', label: 'Dashboard', to: '/admin', icon: LayoutDashboard, color: 'navy' },
  ...Object.entries(resources).map(([key, r]) => ({ group: 'Go to', label: r.title, to: `/admin/${key}`, icon: r.icon, color: r.tone })),
  { group: 'Go to', label: 'Settings', to: '/admin/settings', icon: Settings, color: 'yellow' },
  { group: 'Go to', label: 'Account', to: '/admin/account', icon: UserCog, color: 'blue' },
  ...Object.entries(resources).map(([key, r]) => ({ group: 'Create', label: `New ${r.singular}`, to: `/admin/${key}/new`, icon: Plus, color: r.tone })),
  { group: 'Other', label: 'View website', href: '/', icon: ExternalLink, color: 'green' },
  { group: 'Other', label: 'Log out', run: logout, icon: LogOut, color: 'red' },
];

/** Ctrl/⌘ K: jump anywhere, create anything, or find a property, project or team member. */
export default function CommandMenu({ open, onClose, logout }) {
  const navigate = useNavigate();
  const dialog = useRef(null);
  const input = useRef(null);
  const [query, setQuery] = useState('');
  const [records, setRecords] = useState([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const node = dialog.current;
    if (open && !node.open) {
      node.showModal();
      setQuery('');
      setActive(0);
      input.current?.focus();
      Promise.all(['properties', 'projects', 'team'].map((key) =>
        api(resources[key].endpoint)
          .then((list) => list.map((item) => ({
            group: resources[key].title,
            label: item.title ?? item.name,
            hint: item.ref,
            to: `/admin/${key}/${item.id}`,
            icon: resources[key].icon,
            color: resources[key].tone,
          })))
          .catch(() => []),
      )).then((lists) => setRecords(lists.flat()));
    }
    if (!open && node.open) node.close();
  }, [open]);

  const items = useMemo(() => {
    const all = [...staticItems(logout), ...records];
    const q = query.trim().toLowerCase();
    if (!q) return all.filter((i) => i.group !== 'Create' && !resources[i.group?.toLowerCase()]).slice(0, 14);
    return all
      .filter((i) => `${i.label} ${i.hint ?? ''}`.toLowerCase().includes(q))
      .sort((a, b) => Number(b.label.toLowerCase().startsWith(q)) - Number(a.label.toLowerCase().startsWith(q)))
      .slice(0, 14);
  }, [query, records, logout]);

  const choose = (item) => {
    onClose();
    if (item.run) item.run();
    else if (item.href) window.open(item.href, '_blank', 'noopener');
    else navigate(item.to);
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive((a) => Math.min(items.length - 1, a + 1)); }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    if (event.key === 'Enter' && items[active]) { event.preventDefault(); choose(items[active]); }
  };

  let lastGroup = '';
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-label="Command menu"
      className="ui-sharp mt-16 w-full max-w-measure border bg-white p-0 text-text shadow-float backdrop:bg-overlay"
    >
      <div className="flex items-center gap-3 border-b px-4">
        <Icon as={Search} className="text-muted" />
        <input
          ref={input}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={onKeyDown}
          placeholder="Search pages, properties, projects, people…"
          aria-label="Search"
          role="combobox"
          aria-expanded="true"
          aria-controls="command-list"
          aria-activedescendant={items[active] ? `cmd-${active}` : undefined}
          className="h-control min-w-0 flex-1 bg-transparent text-body outline-none"
        />
        <Kbd>Esc</Kbd>
      </div>
      <ul id="command-list" role="listbox" className="max-h-chat-h overflow-y-auto py-2">
        {items.length === 0 && <li className="px-4 py-3 text-small text-muted">Nothing found.</li>}
        {items.map((item, i) => {
          const header = item.group !== lastGroup ? item.group : null;
          lastGroup = item.group;
          return (
            <li key={`${item.group}-${item.label}-${item.to ?? i}`} role="presentation">
              {header && <p className="px-4 pb-1 pt-3 text-small text-muted">{header}</p>}
              <button
                id={`cmd-${i}`}
                type="button"
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => choose(item)}
                className={cx('flex min-h-control-sm w-full items-center gap-3 px-4 text-left text-small', i === active && 'bg-surface')}
              >
                <span className={cx('flex size-6 items-center justify-center', tone(item.color).soft, tone(item.color).text)}><Icon as={item.icon} /></span>
                <span className="flex-1 truncate">{item.label}</span>
                {item.hint && <span className="tabular-nums text-muted">{item.hint}</span>}
                {i === active && <Icon as={CornerDownLeft} className="text-muted" />}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="flex gap-4 border-t px-4 py-2 text-small text-muted">
        <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span>
        <span className="flex items-center gap-1"><Kbd>↵</Kbd> open</span>
      </p>
    </dialog>
  );
}
