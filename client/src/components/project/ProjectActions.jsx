import { Calendar, Download, ExternalLink, MessageCircle } from 'lucide-react';
import Button from '../ui/Button.jsx';
import { useContact } from '../../hooks/useContact.js';
import { absoluteUrl, projectPath, safeUrl } from '../../lib/links.js';
import { composeMessage, messages } from '../../lib/whatsapp.js';

export default function ProjectActions({ project }) {
  const { wa } = useContact();
  const link = absoluteUrl(projectPath(project));
  const price = wa(messages.project(project.name, link));
  const enquire = wa(composeMessage('Hello, I would like to enquire about this project.', { Project: project.name, Link: link }));
  const chat = wa(composeMessage('Hello, I am interested in this project.', { Project: project.name, Link: link }));
  const visit = wa(composeMessage(messages.siteVisit, { Project: project.name, Link: link }));
  const brochure = safeUrl(project.brochure?.url);
  const pages = (project.links ?? []).filter((l) => l.title && safeUrl(l.url));

  return (
    <div className="space-y-3">
      {price && <Button href={price} className="w-full">Get Payment Plan</Button>}
      <div className="flex flex-wrap gap-3">
        {enquire && <Button size="sm" variant="outline" href={enquire} aria-label={`Enquire about ${project.name} on WhatsApp`}>Enquire</Button>}
        {chat && <Button size="sm" variant="outline" icon={MessageCircle} href={chat}>WhatsApp</Button>}
        {brochure && <Button size="sm" variant="outline" icon={Download} href={brochure} target="_blank" rel="noopener noreferrer">Brochure</Button>}
        {visit && <Button size="sm" variant="outline" icon={Calendar} href={visit}>Book a Site Visit</Button>}
      </div>
      {pages.length > 0 && (
        <ul aria-label={`More about ${project.name}`} className="flex flex-wrap gap-3">
          {pages.map((l, i) => (
            <li key={`${l.url}-${i}`}>
              {/* Pages on this site open in place; other sites open in a new tab */}
              {l.url.startsWith('/')
                ? <Button size="sm" variant="outline" to={l.url}>{l.title}</Button>
                : <Button size="sm" variant="outline" iconAfter={ExternalLink} href={l.url}>{l.title}</Button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
