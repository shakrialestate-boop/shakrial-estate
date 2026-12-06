import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import Card from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import CardMedia from './CardMedia.jsx';
import { useContact } from '../../hooks/useContact.js';
import { absoluteUrl, projectPath } from '../../lib/links.js';
import { messages } from '../../lib/whatsapp.js';

export default function ProjectCard({ project }) {
  const { name, location, status, photos } = project;
  const path = projectPath(project);
  const url = useContact().wa(messages.project(name, absoluteUrl(path)));

  return (
    <Card as="article" interactive className="relative flex gap-3 p-inset md:flex-col md:gap-0">
      <CardMedia photo={photos?.[0]} art="tower" alt={name} ratio="aspect-portrait md:aspect-project" className="w-2/5 shrink-0 self-start md:w-full" />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1 md:gap-2 md:p-3">
        {status && <p className="text-small text-pop-green">{status}</p>}
        <h3 className="text-title">
          <Link to={path} viewTransition className="after:absolute after:inset-0 after:rounded-card">{name}</Link>
        </h3>
        {location && <p className="flex items-center gap-1 text-small text-muted"><Icon as={MapPin} className="text-pop-red" />{location}</p>}
        {url && (
          <Button size="sm" href={url} iconAfter={ArrowRight} className="relative z-sticky mt-auto">
            <span className="md:hidden">Price & plan</span>
            <span className="hidden md:inline">Get Payment Plan</span>
          </Button>
        )}
      </div>
    </Card>
  );
}
