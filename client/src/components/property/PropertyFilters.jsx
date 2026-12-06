import Chip from '../ui/Chip.jsx';
import Select from '../ui/Select.jsx';
import { budgets, categories, typeLabels, uniqueValues } from '../../lib/listings.js';

const anyOption = (label) => ({ value: '', label });

/** Options come from the listings; a filter with nothing to choose is hidden. */
export default function PropertyFilters({ listings, values, onChange }) {
  const types = uniqueValues(listings, 'type');
  const cities = uniqueValues(listings, 'city');
  const bedCounts = uniqueValues(listings.filter((p) => typeof p.beds === 'number'), 'beds').sort((a, b) => a - b);
  const priced = listings.some((p) => typeof p.price === 'number');
  const brackets = budgets[values.category === 'rent' ? 'rent' : 'sale'];

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div role="group" aria-label="Category" className="-mx-gutter flex gap-2 overflow-x-auto px-gutter md:mx-0 md:flex-wrap md:px-0">
        {categories.map((item) => (
          <Chip key={item.id} active={values.category === item.id} onClick={() => onChange({ category: item.id === 'all' ? '' : item.id, type: '', budget: '' })}>
            {item.label}
          </Chip>
        ))}
      </div>
      <div className="-mx-gutter flex gap-3 overflow-x-auto px-gutter pb-1 md:mx-0 md:flex-wrap md:px-0 md:pb-0">
        {types.length > 1 && (
          <Select label="Type" value={values.type} onChange={(e) => onChange({ type: e.target.value })}
            options={[anyOption('All types'), ...types.map((t) => ({ value: t, label: typeLabels[t] ?? t }))]} />
        )}
        {cities.length > 1 && (
          <Select label="City" value={values.city} onChange={(e) => onChange({ city: e.target.value })}
            options={[anyOption('All cities'), ...cities.map((c) => ({ value: c, label: c }))]} />
        )}
        {priced && (
          <Select label="Budget" value={values.budget} onChange={(e) => onChange({ budget: e.target.value })}
            options={[anyOption('Any'), ...brackets.map((b) => ({ value: b.id, label: b.label }))]} />
        )}
        {bedCounts.length > 1 && (
          <Select label="Beds" value={values.beds} onChange={(e) => onChange({ beds: e.target.value })}
            options={[anyOption('Any'), ...bedCounts.map((n) => ({ value: String(n), label: `${n}+` }))]} />
        )}
      </div>
    </div>
  );
}
