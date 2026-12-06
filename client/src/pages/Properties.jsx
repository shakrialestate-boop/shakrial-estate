import { useSearchParams } from 'react-router-dom';
import PageHero from '../components/layout/PageHero.jsx';
import CtaPanel from '../components/layout/CtaPanel.jsx';
import Section from '../components/ui/Section.jsx';
import Button from '../components/ui/Button.jsx';
import Chip from '../components/ui/Chip.jsx';
import PropertyCard from '../components/cards/PropertyCard.jsx';
import BannerCard from '../components/cards/BannerCard.jsx';
import { propertiesPage } from '../data/content.js';
import { useSite } from '../data/SiteData.jsx';
import { budgetById, filterProperties, sortProperties } from '../lib/listings.js';
import { useTitle } from '../hooks/useTitle.js';

const purposeChips = [['sale', 'Buy'], ['rent', 'Rent']];
const typeChips = [['plot', 'Plot'], ['house', 'House'], ['apartment', 'Apartment']];

export default function Properties() {
  useTitle('Properties');
  const { properties } = useSite();
  // Filters live in the address bar, so links can be shared and Back works
  const [params, setParams] = useSearchParams();
  const values = {
    category: params.get('category') || 'all',
    purpose: params.get('purpose') || '',
    type: params.get('type') || '',
    city: params.get('city') || '',
    beds: params.get('beds') || '',
    budget: params.get('budget') || '',
  };
  const bracket = budgetById(values.budget);
  const sort = params.get('sort') || 'newest';
  const { pageSize, sell } = propertiesPage;
  const shown = Math.max(pageSize, Number(params.get('show')) || pageSize);

  const update = (changes, { keepPage = false } = {}) => {
    const next = new URLSearchParams(params);
    if (!keepPage) next.delete('show');
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  };

  const results = sortProperties(filterProperties(properties, { ...values, minPrice: bracket?.min ?? null, maxPrice: bracket?.max ?? null }), sort);
  const visible = results.slice(0, shown);

  return (
    <>
      <PageHero
        title={propertiesPage.listTitle}
        text={properties.length > 0 && <span role="status" className="tabular-nums">Showing <span className="text-pop-blue">{visible.length}</span> of {results.length}</span>}
      >
        {properties.length > 0 && (
          <div role="group" aria-label="Filter properties" className="flex flex-wrap gap-2">
            <Chip active={!values.purpose && !values.type && values.category === 'all'} onClick={() => update({ purpose: '', type: '', category: '' })}>All</Chip>
            {purposeChips.map(([value, label]) => (
              <Chip key={value} active={values.purpose === value} onClick={() => update({ purpose: values.purpose === value ? '' : value, category: '' })}>{label}</Chip>
            ))}
            <span aria-hidden="true" className="mx-1 w-px shrink-0 self-stretch bg-border" />
            {typeChips.map(([value, label]) => (
              <Chip key={value} active={values.type === value} onClick={() => update({ type: values.type === value ? '' : value, category: '' })}>{label}</Chip>
            ))}
          </div>
        )}
      </PageHero>

      <Section>
        {properties.length > 0 ? (
          <>

            {results.length ? (
              <div className="grid gap-grid md:grid-cols-2 lg:grid-cols-3">
                {visible.map((property) => <PropertyCard key={property.id} property={property} detailed />)}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 rounded-card bg-surface p-panel text-center">
                <p>No properties match these filters.</p>
                <Button variant="outline" onClick={() => setParams({}, { replace: true })}>Clear filters</Button>
              </div>
            )}

            {visible.length < results.length && (
              <div className="mt-heading flex justify-center">
                <Button variant="outline" onClick={() => update({ show: String(shown + pageSize) }, { keepPage: true })}>
                  Load More Properties
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-card bg-surface p-panel text-center">
            <p>New listings are being added. Contact us and we will help you find the right property.</p>
          </div>
        )}
      </Section>

      <Section>
        <BannerCard level="h2" title={sell.title} text={sell.text} action={<Button to="/sell">{sell.action}</Button>} />
      </Section>
      <CtaPanel />
    </>
  );
}
