/** Pure listing logic: no React, no browser, so it can be tested with node --test. */

export const categories = [
  { id: 'all', label: 'All', match: () => true },
  { id: 'buy', label: 'Buy', match: (p) => p.purpose === 'sale' && p.type !== 'plot' },
  { id: 'rent', label: 'Rent', match: (p) => p.purpose === 'rent' },
  { id: 'plots', label: 'Plots', match: (p) => p.type === 'plot' },
];

export const typeLabels = { house: 'House', apartment: 'Apartment', plot: 'Plot', commercial: 'Commercial' };
export const artForType = { house: 'house', apartment: 'apartments', plot: 'plot', commercial: 'tower' };

export const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

/** Search brackets in PKR (filters, not business facts). */
const CRORE = 1e7;
const LAKH = 1e5;
export const budgets = {
  sale: [
    { id: 's1', label: 'Under 1 Crore', min: 0, max: CRORE },
    { id: 's2', label: '1 to 3 Crore', min: CRORE, max: 3 * CRORE },
    { id: 's3', label: '3 to 6 Crore', min: 3 * CRORE, max: 6 * CRORE },
    { id: 's4', label: 'Above 6 Crore', min: 6 * CRORE, max: null },
  ],
  rent: [
    { id: 'r1', label: 'Under 50 Thousand', min: 0, max: 50000 },
    { id: 'r2', label: '50 Thousand to 1 Lakh', min: 50000, max: LAKH },
    { id: 'r3', label: '1 to 2 Lakh', min: LAKH, max: 2 * LAKH },
    { id: 'r4', label: 'Above 2 Lakh', min: 2 * LAKH, max: null },
  ],
};
export const budgetById = (id) => [...budgets.sale, ...budgets.rent].find((b) => b.id === id);

export const badgeFor = (p) => (p.type === 'plot' ? 'Plot' : p.purpose === 'rent' ? 'For Rent' : 'For Sale');
export const locationOf = (p) => [p.society, p.city].filter(Boolean).join(', ');

const trim = (n) => String(Number(n.toFixed(2)));

export function formatPkr(value) {
  return `PKR ${Number(value).toLocaleString('en-PK', { maximumFractionDigits: 0 })}`;
}

/** Pakistani style, as on property portals: PKR 3.95 Crore, PKR 85 Lakh, PKR 85 Thousand. */
export function formatPkrShort(value) {
  const v = Number(value);
  if (v >= CRORE) return `PKR ${trim(v / CRORE)} Crore`;
  if (v >= LAKH) return `PKR ${trim(v / LAKH)} Lakh`;
  if (v >= 1000) return `PKR ${trim(v / 1000)} Thousand`;
  return formatPkr(v);
}

export function priceLabel(p, { short = true } = {}) {
  if (typeof p.price !== 'number') return 'Price on Call';
  const text = short ? formatPkrShort(p.price) : formatPkr(p.price);
  return p.purpose === 'rent' ? `${text} / month` : text;
}

export function dateLabel(p) {
  const date = new Date(p.updatedAt);
  return p.updatedAt && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';
}

/**
 * category: tab on the Properties page. purpose: 'sale' | 'rent' (chat assistant).
 * minPrice / maxPrice: listings without a price ("Price on Call") are kept, sorted last.
 */
export function filterProperties(list, { category = 'all', purpose = '', type = '', city = '', beds = '', minPrice = null, maxPrice = null } = {}) {
  const chosen = categories.find((c) => c.id === category) ?? categories[0];
  const inBudget = (p) =>
    typeof p.price !== 'number' || ((minPrice === null || p.price >= minPrice) && (maxPrice === null || p.price <= maxPrice));
  return list.filter(
    (p) =>
      chosen.match(p) &&
      (!purpose || p.purpose === purpose) &&
      (!type || p.type === type) &&
      (!city || p.city === city) &&
      (!beds || (typeof p.beds === 'number' && p.beds >= Number(beds))) &&
      inBudget(p),
  );
}

/** Listings without a price ("Price on Call") go last in every order. */
export function sortProperties(list, sort = 'newest') {
  const newest = (a, b) => String(b.updatedAt ?? '').localeCompare(String(a.updatedAt ?? ''));
  const has = (p) => typeof p.price === 'number';
  if (sort !== 'price-asc' && sort !== 'price-desc') return [...list].sort(newest);
  const direction = sort === 'price-asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    if (has(a) !== has(b)) return has(a) ? -1 : 1;
    return (has(a) && (a.price - b.price) * direction) || newest(a, b);
  });
}

/** Same purpose is required; same type and same city rank higher. */
export function similarProperties(list, current, limit = 3) {
  const score = (p) => (p.type === current.type ? 2 : 0) + (p.city === current.city ? 1 : 0);
  return list
    .filter((p) => p.id !== current.id && p.purpose === current.purpose && score(p) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

export const uniqueValues = (list, key) =>
  [...new Set(list.map((item) => item[key]).filter((v) => v !== null && v !== undefined && v !== ''))].sort();

/** Featured listings first (up to 3), topped up with the newest. */
export function featuredProperties(list, limit = 3) {
  const featured = list.filter((p) => p.featured);
  const rest = sortProperties(list.filter((p) => !p.featured));
  return [...featured, ...rest].slice(0, limit);
}

/** "50 lakh", "2.5 crore", "80k" -> PKR. Bare small numbers are ambiguous: undefined. */
export function parseAmount(text) {
  const match = String(text).toLowerCase().replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|lac|lakh|million|m\b|k\b|thousand)?/);
  if (!match) return undefined;
  const n = Number(match[1]);
  const unit = match[2] ?? '';
  if (unit.startsWith('cr')) return n * CRORE;
  if (unit.startsWith('la')) return n * LAKH;
  if (unit.startsWith('m')) return n * 1e6;
  if (unit.startsWith('k') || unit.startsWith('th')) return n * 1000;
  return n >= 1000 ? n : undefined;
}
