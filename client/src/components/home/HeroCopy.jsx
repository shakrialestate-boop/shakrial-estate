import { ArrowRight, MessageCircle } from 'lucide-react';
import { cx } from '../../lib/cx.js';
import Button from '../ui/Button.jsx';
import { hero } from '../../data/content.js';
import { useContact } from '../../hooks/useContact.js';
import { messages } from '../../lib/whatsapp.js';

// Points right; tilts to the top-right corner when the button is hovered.
const TiltArrow = ({ className, ...props }) => (
  <ArrowRight {...props} className={cx(className, 'transition-transform duration-base group-hover:-rotate-45 group-focus-visible:-rotate-45 motion-reduce:transition-none')} />
);

export default function HeroCopy() {
  const url = useContact().wa(messages.general);
  return (
    <div className="flex flex-col items-center text-center">
      <h1 className="max-w-measure-heading text-h2 font-medium font-semibold">{hero.title}</h1>
      <p className="mt-2 max-w-measure font-medium text-hero-brown-muted">{hero.text}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        <Button variant="light" size="sm" to="/properties" iconAfter={TiltArrow} className="group">Explore Properties</Button>
        {url && <Button variant="glass" size="sm" href={url} icon={MessageCircle} className="max-md:hidden">WhatsApp Us</Button>}
      </div>
    </div>
  );
}
