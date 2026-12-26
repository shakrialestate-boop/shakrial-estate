import test from 'node:test';
import assert from 'node:assert/strict';
import { answer, answersFromLink, applyPath, buildMessage, pathFor, summaryOf } from '../src/lib/applyFlow.js';

const ctx = {
  societies: [{ name: 'DHA Phase 2' }, { name: 'Bahria Town' }, { name: 'DHA Phase 2' }],
  projects: [{ name: 'Milano Square', slug: 'milano-square', unitTypes: ['Shop', 'Apartment'] }],
  about: '',
};
const ids = (answers, c = ctx) => pathFor(answers, c).map((s) => s.id);
const pick = (answers, id, value, c = ctx) => {
  const option = pathFor(answers, c).find((s) => s.id === id).options.find((o) => o.value === value);
  assert.ok(option, `${id} has option ${value}`);
  return answer(answers, id, option, c);
};

test('each service follows its own path and always ends with contact', () => {
  assert.deepEqual(ids({ need: { value: 'sell' }, type: { value: 'plot' } }), ['need', 'type', 'plotUse', 'size', 'condition', 'location', 'budget', 'timeline', 'contact']);
  assert.deepEqual(ids({ need: { value: 'rent' }, type: { value: 'apartment' } }), ['need', 'type', 'size', 'location', 'furnished', 'budget', 'timeline', 'contact']);
  assert.deepEqual(ids({ need: { value: 'build' }, buildWork: { value: 'A complete new house' } }), ['need', 'buildWork', 'hasPlot', 'size', 'location', 'floors', 'design', 'budget', 'timeline', 'contact']);
  assert.deepEqual(ids({ need: { value: 'invest' } }), ['need', 'project', 'unit', 'payment', 'contact']);
  assert.deepEqual(ids({ need: { value: 'visit' } }, { ...ctx, about: 'House (ID 12)' }), ['need', 'visitDay', 'visitTime', 'contact']);
});

test('options follow earlier answers', () => {
  const apartment = pathFor({ need: { value: 'buy' }, type: { value: 'apartment' } }, ctx).find((s) => s.id === 'size');
  assert.equal(apartment.title, 'How many bedrooms?');
  const units = pathFor({ need: { value: 'invest' }, project: { value: 'milano-square' } }, ctx).find((s) => s.id === 'unit');
  assert.deepEqual(units.options.map((o) => o.label), ['Shop', 'Apartment', 'Not sure yet']);
  const areas = pathFor({ need: { value: 'buy' } }, ctx).find((s) => s.id === 'location');
  assert.deepEqual(areas.options.map((o) => o.label), ['DHA Phase 2', 'Bahria Town', 'Somewhere else', 'Not sure yet']);
});

test('invest is offered only when there are projects', () => {
  const services = (c) => pathFor({}, c)[0].options.map((o) => o.value);
  assert.ok(services(ctx).includes('invest'));
  assert.ok(!services({ ...ctx, projects: [] }).includes('invest'));
});

test('changing an answer drops later answers that no longer fit, keeps the rest', () => {
  let a = pick({}, 'need', 'buy');
  a = pick(a, 'type', 'plot');
  a = pick(a, 'plotUse', 'Residential');
  a = pick(a, 'size', '10 Marla');
  a = pick(a, 'budget', '1 to 3 Crore');
  a = pick(a, 'type', 'apartment');
  assert.equal(a.plotUse, undefined);
  assert.equal(a.size, undefined, 'marla size does not fit an apartment');
  assert.equal(a.budget.value, '1 to 3 Crore', 'budget options are the same, so it stays');
});

test('message lists the answers in order with the contact details', () => {
  let a = pick({}, 'need', 'sell');
  a = pick(a, 'type', 'house');
  a = pick(a, 'size', '10 Marla');
  a = answer(a, 'location', { value: 'DHA Phase 2', label: 'DHA Phase 2', detail: 'Street 4' }, ctx);
  const text = buildMessage(a, { name: 'Ali', phone: '03001234567', via: 'WhatsApp', notes: '' }, ctx);
  assert.equal(text, [
    'Hello, I would like to sell my property.',
    'Property: House',
    'Size: 10 Marla',
    'Area: DHA Phase 2, Street 4',
    'Name: Ali',
    'Phone: 03001234567',
    'Best way to reach me: WhatsApp',
  ].join('\n'));
  assert.equal(summaryOf(a, ctx)[0].value, 'Sell');
});

test('links preset the service and project', () => {
  const from = (q) => answersFromLink(new URLSearchParams(q), ctx);
  assert.deepEqual(from('need=sell'), { need: { value: 'sell', label: 'Sell' } });
  assert.equal(from('need=invest&project=milano-square').project.label, 'Milano Square');
  assert.equal(from('need=visit&project=milano-square').visitWhat.value, 'One of our projects');
  assert.deepEqual(from('need=nonsense'), {});
  assert.equal(applyPath({ need: 'visit', about: 'House (ID 7)' }), '/apply?need=visit&about=House+%28ID+7%29');
  assert.equal(applyPath(), '/apply');
});
