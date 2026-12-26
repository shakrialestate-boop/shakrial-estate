import { useParams } from 'react-router-dom';
import { Calendar, Check, MapPin, MessageCircle, Phone } from 'lucide-react';
import PageHero from '../components/layout/PageHero.jsx';
import MobileActionBar from '../components/layout/MobileActionBar.jsx';
import WhatsAppFab from '../components/layout/WhatsAppFab.jsx';
import Section from '../components/ui/Section.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import FactTile from '../components/ui/FactTile.jsx';
import FeatureList from '../components/ui/FeatureList.jsx';
import Gallery from '../components/ui/Gallery.jsx';
import PropertyCard from '../components/cards/PropertyCard.jsx';
import NotFound from './NotFound.jsx';
import { useSite } from '../data/SiteData.jsx';
import { useContact } from '../hooks/useContact.js';
import { useTitle } from '../hooks/useTitle.js';
import { artForType, badgeFor, dateLabel, locationOf, priceLabel, similarProperties, typeLabels } from '../lib/listings.js';
import { absoluteUrl, propertyPath, safeUrl } from '../lib/links.js';
import { messages } from '../lib/whatsapp.js';
import { applyPath } from '../lib/applyFlow.js';

export default function PropertyDetail() {
  const { id } = useParams();
  const { properties } = useSite();
  const { wa, call } = useContact();
  const property = properties.find((item) => item.ref === id);
  useTitle(property?.title ?? 'Property not found');
  if (!property) return <NotFound title="Property not found" backTo="/properties" backLabel="All properties" />;

  const { ref, title, size, beds, baths, description, features, photos, mapUrl } = property;
  const art = artForType[property.type];
  const link = absoluteUrl(propertyPath(property));
  const message = messages.property(property, link);
  const chat = wa(message);
  const visit = applyPath({ need: 'visit', about: ref ? `${title} (ID ${ref})` : title });
  const map = safeUrl(mapUrl);
  const location = locationOf(property);
  const similar = similarProperties(properties, property);

  return (
    <>
      <PageHero title={title} text={location} photo={photos?.[0]} art={art}>
        <span className="flex min-h-badge items-center rounded-pill border bg-white px-4 text-small text-text">{badgeFor(property)}</span>
      </PageHero>

      <Section>
        <div className="grid gap-grid lg:grid-cols-3">
          <div className="min-w-0 space-y-heading lg:col-span-2">
            <Gallery key={ref} photos={photos} title={title} art={art} />
            {description && (
              <div className="space-y-3">
                <h2 className="text-h3">About this property</h2>
                <p className="max-w-measure whitespace-pre-line text-muted">{description}</p>
              </div>
            )}
            <FeatureList title="Features" items={features} icon={Check} tone="green" />
            {map && (
              <div className="space-y-3">
                <h2 className="text-h3">Location</h2>
                {location && <p className="text-muted">{location}</p>}
                <Button href={map} variant="outline" icon={MapPin}>View on Map</Button>
              </div>
            )}
          </div>

          <aside aria-label="Price and contact" className="order-first lg:order-none">
            <Card className="space-y-6 p-card lg:sticky lg:top-header">
              <div>
                <p className="text-small text-muted">Price</p>
                <p className="break-words text-h2 tabular-nums text-pop-green">{priceLabel(property)}</p>
                {typeof property.price === 'number' && <p className="text-small tabular-nums text-muted">{priceLabel(property, { short: false })}</p>}
              </div>
              <dl className="grid grid-cols-2 gap-3">
                <FactTile label="Size" value={size} />
                <FactTile label="Type" value={typeLabels[property.type]} />
                <FactTile label="Bedrooms" value={beds} />
                <FactTile label="Bathrooms" value={baths} />
                <FactTile label="Property ID" value={ref} />
                <FactTile label="Updated" value={dateLabel(property)} />
              </dl>
              {(chat || call) && (
                <div className="hidden flex-col gap-3 lg:flex">
                  {chat && <Button href={chat} variant="whatsapp" icon={MessageCircle}>WhatsApp</Button>}
                  {call && <Button href={call} variant="outline" icon={Phone}>Call</Button>}
                </div>
              )}
              <Button to={visit} icon={Calendar} className="w-full">Book a Site Visit</Button>
            </Card>
          </aside>
        </div>
      </Section>

      {similar.length > 0 && (
        <Section>
          <SectionHeading title="Similar Listings" action={<Button to="/properties" variant="outline" size="sm">View all properties</Button>} />
          <div className="grid gap-grid md:grid-cols-2 lg:grid-cols-3">
            {similar.map((item) => <PropertyCard key={item.id} property={item} />)}
          </div>
        </Section>
      )}

      <WhatsAppFab message={message} desktopOnly />
      <MobileActionBar callUrl={call} chatUrl={chat} />
    </>
  );
}
