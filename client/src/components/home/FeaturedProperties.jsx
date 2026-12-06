import { ArrowRight, Sparkles } from 'lucide-react';
import Section from '../ui/Section.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import Button from '../ui/Button.jsx';
import PropertyCard from '../cards/PropertyCard.jsx';
import { useSite } from '../../data/SiteData.jsx';
import { featuredProperties } from '../../lib/listings.js';

export default function FeaturedProperties() {
  const featured = featuredProperties(useSite().properties);
  if (!featured.length) return null;
  return (
    <Section>
      <SectionHeading
        title="Handpicked Properties Available Now"
        eyebrow={{ text: 'Fresh listings', tone: 'blue', icon: Sparkles }}
        action={<Button to="/properties" variant="outline" size="sm" iconAfter={ArrowRight}>View all properties</Button>}
      />
      <div className="grid gap-grid md:grid-cols-2 lg:grid-cols-3">
        {featured.map((property) => <PropertyCard key={property.id} property={property} />)}
      </div>
    </Section>
  );
}
