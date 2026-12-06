import test from 'node:test';
import assert from 'node:assert/strict';
import { featuredProperties, filterProperties, formatPkrShort, parseAmount, priceLabel, similarProperties, sortProperties } from '../src/lib/listings.js';

const list = [
  { id: 'a', purpose: 'sale', type: 'house', city: 'Islamabad', beds: 3, price: 20, updatedAt: '2000-01-01' },
  { id: 'b', purpose: 'rent', type: 'apartment', city: 'Rawalpindi', beds: 2, price: 10, updatedAt: '2000-01-03' },
  { id: 'c', purpose: 'sale', type: 'plot', city: 'Islamabad', beds: null, price: null, updatedAt: '2000-01-04', featured: true },
  { id: 'd', purpose: 'sale', type: 'house', city: 'Rawalpindi', beds: 5, price: 30, updatedAt: '2000-01-02' },
];
const ids = (items) => items.map((p) => p.id).join('');

test('categories', () => {
  assert.equal(ids(filterProperties(list, { category: 'buy' })), 'ad');
  assert.equal(ids(filterProperties(list, { category: 'rent' })), 'b');
  assert.equal(ids(filterProperties(list, { category: 'plots' })), 'c');
  assert.equal(ids(filterProperties(list, { category: 'nonsense' })), 'abcd');
});

test('combined filters and minimum bedrooms', () => {
  assert.equal(ids(filterProperties(list, { city: 'Rawalpindi', type: 'house' })), 'd');
  assert.equal(ids(filterProperties(list, { beds: '3' })), 'ad');
});

test('sorting keeps price on call last', () => {
  assert.equal(ids(sortProperties(list)), 'cbda');
  assert.equal(ids(sortProperties(list, 'price-asc')), 'badc');
  assert.equal(ids(sortProperties(list, 'price-desc')), 'dabc');
});

test('similar listings share the purpose and exclude the current one', () => {
  assert.equal(ids(similarProperties(list, list[0])), 'dc');
});

test('featured first, then newest', () => {
  assert.equal(ids(featuredProperties(list)), 'cbd');
});

test('price label', () => {
  assert.equal(priceLabel({ price: null }), 'Price on Call');
  assert.equal(priceLabel({ price: 39500000, purpose: 'sale' }), 'PKR 3.95 Crore');
  assert.equal(priceLabel({ price: 1500000, purpose: 'sale' }, { short: false }), 'PKR 1,500,000');
  assert.equal(priceLabel({ price: 85000, purpose: 'rent' }), 'PKR 85 Thousand / month');
  assert.equal(formatPkrShort(8500000), 'PKR 85 Lakh');
});

test('budget filter keeps price on call', () => {
  assert.equal(ids(filterProperties(list, { maxPrice: 20 })), 'abc');
  assert.equal(ids(filterProperties(list, { purpose: 'sale', minPrice: 25 })), 'cd');
});

test('typed amounts', () => {
  assert.equal(parseAmount('under 2.5 crore'), 2.5e7);
  assert.equal(parseAmount('50 lakh'), 5e6);
  assert.equal(parseAmount('80k'), 80000);
  assert.equal(parseAmount('3'), undefined);
});
