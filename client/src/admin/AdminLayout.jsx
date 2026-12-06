import { NavLink, Outlet } from 'react-router-dom';
import { ExternalLink, LayoutDashboard, LogOut, Search, Settings, UserCog } from 'lucide-react';
import Logo from '../components/layout/Logo.jsx';
import Icon from '../components/ui/Icon.jsx';
import Kbd, { modKey } from '../components/ui/Kbd.jsx';
import { cx } from '../lib/cx.js';
import { useAuth } from './AdminApp.jsx';
import { resources } from './resources.js';
import { Stripe, tone } from './ui.jsx';

const links = [
  ['/admin', 'Dashboard', LayoutDashboard, 'navy'],
  ...Object.entries(resources).map(([key, r]) => [`/admin/${key}`, r.title, r.icon, r.tone]),
  ['/admin/settings', 'Settings', Settings, 'yellow'],
  ['/admin/account', 'Account', UserCog, 'blue'],
];

export default function AdminLayout() {
  const { user, logout, openCommand } = useAuth();
  return (
    <div className="ui-sharp min-h-screen bg-white text-text lg:grid lg:grid-cols-admin">
      <aside className="border-b bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <Stripe />
        <div className="flex items-center justify-between gap-3 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <Logo small />
            <span className="min-w-0">
              <span className="block text-body font-medium">Shakrial Admin</span>
              <span className="block truncate text-small text-muted">{user.email}</span>
            </span>
          </div>
          <button type="button" onClick={openCommand} aria-label="Search" className="flex size-control-sm items-center justify-center border lg:hidden">
            <Icon as={Search} />
          </button>
        </div>
        <button
          type="button"
          onClick={openCommand}
          className="mx-4 mb-3 hidden min-h-control-sm items-center gap-2 border px-3 text-left text-small text-muted hover:border-border-strong lg:flex"
        >
          <Icon as={Search} />
          <span className="flex-1">Search or jump to…</span>
          <Kbd>{modKey}</Kbd><Kbd>K</Kbd>
        </button>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-2 pb-2 lg:flex-1 lg:flex-col lg:overflow-visible">
          {links.map(([to, label, icon, color]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin'}
              className={({ isActive }) => cx(
                'relative flex min-h-control-sm shrink-0 items-center gap-3 px-3 text-small transition-colors',
                isActive ? 'bg-surface font-medium' : 'hover:bg-surface',
              )}
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className={cx('absolute inset-y-0 left-0 w-1', tone(color).bar)} aria-hidden="true" />}
                  <Icon as={icon} className={tone(color).text} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="hidden border-t p-2 lg:block">
          <a href="/" target="_blank" rel="noopener" className="flex min-h-control-sm items-center gap-3 px-3 text-small hover:bg-surface">
            <Icon as={ExternalLink} className="text-pop-green" /> View website
          </a>
          <button type="button" onClick={logout} className="flex min-h-control-sm w-full items-center gap-3 px-3 text-left text-small hover:bg-surface">
            <Icon as={LogOut} className="text-pop-red" /> Log out
          </button>
        </div>
      </aside>
      <main id="main" className="min-w-0 p-gutter pb-16">
        <Outlet />
      </main>
    </div>
  );
}
