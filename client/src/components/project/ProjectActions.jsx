import { Calendar, Download, ExternalLink, MessageCircle } from 'lucide-react';
import Button from '../ui/Button.jsx';
import { useContact } from '../../hooks/useContact.js';
import { absoluteUrl, projectPath, safeUrl } from '../../lib/links.js';
import { composeMessage } from '../../lib/whatsapp.js';
import { applyPath } from '../../lib/applyFlow.js';

export default function ProjectActions({ project }) {
  const { wa } = useContact();
  const link = absoluteUrl(projectPath(project));
  const invest = applyPath({ need: 'invest', project: project.slug });
  const chat = wa(composeMessage('Hello, I am interested in this project.', { Project: project.name, Link: link }));
  const brochure = safeUrl(project.brochure?.url);
  const pages = (project.links ?? []).filter((l) => l.title && safeUrl(l.url));

  return (
    <div className="space-y-3">
      <Button to={invest} className="w-full">Get Payment Plan</Button>
      <div className="flex flex-wrap gap-3">
        <Button size="sm" variant="outline" to={invest} aria-label={`Enquire about ${project.name}`}>Enquire</Button>
        {chat && <Button size="sm" variant="outline" icon={MessageCircle} href={chat}>WhatsApp</Button>}
        {brochure && <Button size="sm" variant="outline" icon={Download} href={brochure} target="_blank" rel="noopener noreferrer">Brochure</Button>}
        <Button size="sm" variant="outline" icon={Calendar} to={applyPath({ need: 'visit', project: project.slug })}>Book a Site Visit</Button>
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
