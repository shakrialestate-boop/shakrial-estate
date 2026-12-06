import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import FactTile from '../ui/FactTile.jsx';
import Icon from '../ui/Icon.jsx';
import CardMedia from '../cards/CardMedia.jsx';
import ProjectActions from './ProjectActions.jsx';
import { projectPath } from '../../lib/links.js';
import { cx } from '../../lib/cx.js';

/** Wide project row from the Projects layout; compact on mobile. reversed puts photos on the right. */
export default function ProjectFeature({ project, reversed = false }) {
  const { name, status, location, price, paymentPlan, unitTypes, sizes, amenities, photos = [] } = project;
  const [cover, ...rest] = photos;
  const path = projectPath(project);

  return (
    <article id={`project-${project.slug}`} className="scroll-mt-header grid gap-inset rounded-panel bg-surface p-inset lg:grid-cols-2">
      <div className={cx('min-w-0 space-y-inset', reversed && 'lg:order-2')}>
        <Link to={path} viewTransition className="group block" aria-label={name}>
          <CardMedia photo={cover} art="tower" alt={name} ratio="aspect-property" />
        </Link>
        {rest.length > 0 && (
          <div className="hidden grid-cols-3 gap-inset md:grid" aria-hidden="true">
            {rest.slice(0, 3).map((photo) => <CardMedia key={photo.url} photo={photo} art="tower" alt="" ratio="aspect-property" />)}
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-4 p-2 md:gap-5 md:p-card">
        {status && <p className="text-label text-pop-green">{status}</p>}
        <div>
          <h2 className="text-h3 md:text-h2"><Link to={path} viewTransition>{name}</Link></h2>
          {location && <p className="mt-1 flex items-center gap-1 text-small text-muted"><Icon as={MapPin} className="text-pop-red" />{location}</p>}
        </div>
        <dl className="grid grid-cols-2 gap-2 md:gap-3">
          <FactTile label="Price" value={price} />
          <FactTile label="Payment plan" value={paymentPlan?.[0]} />
          <FactTile label="Unit types" value={unitTypes} />
          <FactTile label="Sizes" value={sizes} />
        </dl>
        {amenities?.length > 0 && <p className="text-small text-muted">Amenities: {amenities.join(', ')}</p>}
        <ProjectActions project={project} />
      </div>
    </article>
  );
}
