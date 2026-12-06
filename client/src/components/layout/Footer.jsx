import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import { brand, footerColumns } from '../../data/content.js';
import { useSite } from '../../data/SiteData.jsx';
import { safeUrl, telUrl } from '../../lib/links.js';

const linkClass = 'inline-block py-1 transition-colors hover:text-blue';
const socialNames = { facebook: 'Facebook', instagram: 'Instagram', youtube: 'YouTube', tiktok: 'TikTok', linkedin: 'LinkedIn', x: 'X' };
const headingTones = ['text-pop-blue', 'text-pop-green', 'text-pop-red'];

export default function Footer() {
  const site = useSite();
  const { settings } = site;
  const contactLines = [
    ...(settings.phones ?? []).filter(Boolean).map((p) => ({ label: p, href: telUrl(p) })),
    ...(settings.emails ?? []).filter(Boolean).map((e) => ({ label: e, href: `mailto:${e}` })),
    ...(settings.offices ?? []).filter((o) => o.address).map((o) => ({ label: o.name ? `${o.name}: ${o.address}` : o.address })),
  ];
  const socials = Object.entries(settings.social ?? {}).filter(([, url]) => safeUrl(url));

  return (
    <footer className="footer-clear bg-white">
      <div className="container-page">
        <div className="grid gap-10 border-t pt-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Logo small />
              <span className="text-body font-medium">{settings.companyName || brand.name}</span>
            </div>
            {settings.tagline && <p className="text-small text-muted">{settings.tagline}</p>}
            {socials.length > 0 && (
              <ul className="flex flex-wrap gap-x-4 text-small text-muted">
                {socials.map(([key, url]) => (
                  <li key={key}><a href={url} target="_blank" rel="noopener noreferrer" className={linkClass}>{socialNames[key] ?? key}</a></li>
                ))}
              </ul>
            )}
          </div>

          {footerColumns.map((column, i) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className={`mb-2 text-label ${headingTones[i]}`}>{column.title}</h2>
              <ul className="text-small text-muted">
                {column.links.filter((link) => !link.needs || site[link.needs]?.length).map((link) => (
                  <li key={link.to}><Link to={link.to} viewTransition className={linkClass}>{link.label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}

          {contactLines.length > 0 && (
            <div>
              <h2 className="mb-2 text-label text-pop-yellow">Contact</h2>
              <ul className="text-small tabular-nums text-muted">
                {contactLines.map((line) => (
                  <li key={line.label}>
                    {line.href ? <a href={line.href} className={linkClass}>{line.label}</a> : <span className="inline-block py-1">{line.label}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-small text-muted">
          <Link to="/admin" className="inline-flex min-h-control-sm items-center hover:text-blue">Admin</Link>
          <p>© {new Date().getFullYear()} {(settings.legalName || brand.name).replace(/\.$/, '')}. All rights reserved.</p>
          <p className="md:ml-auto">
            Developed by{' '}
            <a href="https://www.senibytesolutions.com/" target="_blank" rel="noopener noreferrer" className="text-text underline-offset-4 hover:text-blue hover:underline">
              Senibyte Solutions
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
