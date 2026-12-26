/**
 * The step-by-step enquiry on the Apply page. Pure data and logic (no React), so it can be
 * tested with node --test.
 *
 * answers: { [stepId]: { value, label, detail? } }
 * ctx: { societies: [{ name }], projects: [{ name, slug, unitTypes }], about: '' }
 * Each step may set `when(answers, ctx)`; `title` and `options` may be functions of the same.
 */
import { composeMessage } from './whatsapp.js';

const o = (label, hint) => ({ value: label, label, ...(hint && { hint }) });
const need = (a) => a.need?.value;
const type = (a) => a.type?.value;
const isNeed = (...values) => (a) => values.includes(need(a));

export const services = [
  { value: 'buy', label: 'Buy', hint: 'A plot, house, apartment or shop' },
  { value: 'sell', label: 'Sell', hint: 'Get a buyer for your property' },
  { value: 'rent', label: 'Rent', hint: 'Find a place to rent' },
  { value: 'rentout', label: 'Rent Out', hint: 'Find a tenant for your property' },
  { value: 'build', label: 'Construction', hint: 'Build, finish or renovate' },
  { value: 'invest', label: 'Invest in a Project', hint: 'Our residential and commercial projects', needs: 'projects' },
  { value: 'visit', label: 'Book a Site Visit', hint: 'See a property or project in person' },
];

const intros = {
  buy: 'Hello, I would like to buy a property.',
  sell: 'Hello, I would like to sell my property.',
  rent: 'Hello, I am looking for a property to rent.',
  rentout: 'Hello, I would like to rent out my property.',
  build: 'Hello, I am interested in your construction services.',
  invest: 'Hello, I am interested in investing in one of your projects.',
  visit: 'Hello, I would like to book a site visit.',
};

const marla = ['3 Marla', '5 Marla', '7 Marla', '8 Marla', '10 Marla', '1 Kanal', '2 Kanal', 'Over 2 Kanal'].map((s) => o(s));
const bedrooms = ['Studio', '1 Bedroom', '2 Bedrooms', '3 Bedrooms', '4+ Bedrooms'].map((s) => o(s));
const sqft = ['Under 300 sq ft', '300 to 600 sq ft', '600 to 1,000 sq ft', '1,000 to 2,500 sq ft', 'Above 2,500 sq ft'].map((s) => o(s));
const portions = ['5 Marla', '7 Marla', '10 Marla', '1 Kanal'].map((s) => o(s));
const salePrices = ['Under 50 Lakh', '50 Lakh to 1 Crore', '1 to 3 Crore', '3 to 6 Crore', 'Above 6 Crore'].map((s) => o(s));
const monthly = ['Under 50 Thousand', '50 Thousand to 1 Lakh', '1 to 2 Lakh', 'Above 2 Lakh'].map((s) => o(s));

/** Location step: pick an area; "Somewhere else" asks for its name. */
export const OTHER_AREA = 'Somewhere else';
export const NOT_SURE = 'Not sure yet';
/** Sell, rent out and building on your own plot also ask for the exact spot (optional). */
export const wantsExactLocation = (a) => ['sell', 'rentout'].includes(need(a)) || (need(a) === 'build' && a.hasPlot?.value === 'Yes');

export const steps = [
  {
    id: 'need',
    summary: 'Looking to',
    title: 'What can we help you with?',
    hint: 'Pick one to get started.',
    look: 'cards',
    options: (a, ctx) => services.filter((s) => !s.needs || ctx[s.needs]?.length),
  },
  {
    id: 'type',
    summary: 'Property',
    when: isNeed('buy', 'sell', 'rent', 'rentout'),
    title: (a) => ({ buy: 'What would you like to buy?', sell: 'What are you selling?', rent: 'What would you like to rent?', rentout: 'What are you renting out?' })[need(a)],
    options: (a) =>
      ['buy', 'sell'].includes(need(a))
        ? [
            { value: 'plot', label: 'Plot' },
            { value: 'house', label: 'House' },
            { value: 'apartment', label: 'Apartment' },
            { value: 'commercial', label: 'Shop or Office' },
          ]
        : [
            { value: 'house', label: 'Full House' },
            { value: 'portion', label: 'Upper or Lower Portion' },
            { value: 'apartment', label: 'Apartment' },
            { value: 'commercial', label: 'Shop or Office' },
          ],
  },
  {
    id: 'plotUse',
    summary: 'Plot type',
    when: (a) => type(a) === 'plot',
    title: 'Residential or commercial plot?',
    options: [o('Residential'), o('Commercial')],
  },
  {
    id: 'buildWork',
    summary: 'Work needed',
    when: isNeed('build'),
    title: 'What would you like to build?',
    options: [
      o('A complete new house', 'From design to handover'),
      o('Grey structure only', 'Foundation, frame and roof'),
      o('Finishing work', 'On an existing grey structure'),
      o('Renovation or extension', 'Changes to an existing building'),
      o('Commercial building', 'Shops, offices or a plaza'),
    ],
  },
  {
    id: 'hasPlot',
    summary: 'Own a plot',
    when: (a) => need(a) === 'build' && ['A complete new house', 'Grey structure only', 'Commercial building'].includes(a.buildWork?.value),
    title: 'Do you already own the plot?',
    options: [o('Yes'), o('Not yet, help me find one')],
  },
  {
    id: 'visitWhat',
    summary: 'Visit',
    when: (a, ctx) => need(a) === 'visit' && !ctx.about,
    title: 'What would you like to visit?',
    options: (a, ctx) => [o('A listed property'), ...(ctx.projects?.length ? [o('One of our projects')] : []), o('A society or plot')],
  },
  {
    id: 'project',
    summary: 'Project',
    when: (a, ctx) => ctx.projects?.length > 0 && (need(a) === 'invest' || (need(a) === 'visit' && a.visitWhat?.value === 'One of our projects')),
    title: 'Which project are you interested in?',
    options: (a, ctx) => [...ctx.projects.map((p) => ({ value: p.slug, label: p.name })), o('Not sure, show me options')],
  },
  {
    id: 'unit',
    summary: 'Unit',
    when: isNeed('invest'),
    title: 'What type of unit?',
    options: (a, ctx) => {
      const types = ctx.projects?.find((p) => p.slug === a.project?.value)?.unitTypes?.filter(Boolean) ?? [];
      return [...(types.length ? types : ['Apartment', 'Shop', 'Office']).map((t) => o(t)), o('Not sure yet')];
    },
  },
  {
    id: 'size',
    summary: (a) => (type(a) === 'apartment' ? 'Bedrooms' : need(a) === 'build' ? 'Plot size' : 'Size'),
    when: (a) => Boolean(type(a)) || (need(a) === 'build' && a.buildWork?.value !== undefined),
    title: (a) => {
      if (need(a) === 'build') return 'What is the plot size?';
      if (type(a) === 'apartment') return 'How many bedrooms?';
      if (type(a) === 'commercial') return 'Roughly how big?';
      return 'What size?';
    },
    options: (a) => {
      if (need(a) === 'build') return marla;
      if (type(a) === 'apartment') return bedrooms;
      if (type(a) === 'commercial') return sqft;
      if (type(a) === 'portion') return portions;
      return marla;
    },
  },
  {
    id: 'condition',
    summary: (a) => (type(a) === 'plot' ? 'Plot status' : 'Condition'),
    when: (a) => need(a) === 'sell' && ['plot', 'house', 'apartment'].includes(type(a)),
    title: (a) => ({ plot: 'What is the status of the plot?', house: 'What condition is the house in?', apartment: 'What is the status of the apartment?' })[type(a)],
    options: (a) =>
      ({
        plot: [o('Possession ready'), o('File, no possession yet'), o('Allotment letter')],
        house: [o('Brand new'), o('Lived in, good condition'), o('Needs work'), o('Grey structure')],
        apartment: [o('Ready to move in'), o('Under construction')],
      })[type(a)],
  },
  {
    id: 'location',
    summary: 'Area',
    look: 'location',
    when: (a, ctx) => {
      if (need(a) === 'visit') return !ctx.about && a.visitWhat?.value === 'A society or plot';
      return Boolean(need(a)) && need(a) !== 'invest';
    },
    title: (a) => {
      if (['sell', 'rentout'].includes(need(a))) return 'Where is the property?';
      if (need(a) === 'build') return a.hasPlot?.value === 'Yes' ? 'Where is your plot?' : 'Which area are you considering?';
      if (need(a) === 'visit') return 'Which area would you like to visit?';
      return 'Which area do you prefer?';
    },
    options: (a, ctx) => {
      const names = [...new Set((ctx.societies ?? []).map((s) => s.name).filter(Boolean))];
      const unsure = ['buy', 'rent'].includes(need(a)) || (need(a) === 'build' && a.hasPlot?.value !== 'Yes');
      return [...names.map((n) => o(n)), o(OTHER_AREA), ...(unsure ? [o(NOT_SURE)] : [])];
    },
  },
  {
    id: 'furnished',
    summary: 'Furnishing',
    when: (a) => ['rent', 'rentout'].includes(need(a)) && ['house', 'portion', 'apartment'].includes(type(a)),
    title: (a) => (need(a) === 'rent' ? 'Furnished or unfurnished?' : 'Is it furnished?'),
    options: (a) => [o('Furnished'), o('Semi-furnished'), o('Unfurnished'), ...(need(a) === 'rent' ? [o('No preference')] : [])],
  },
  {
    id: 'floors',
    summary: 'Storeys',
    when: (a) => need(a) === 'build' && !['Renovation or extension', 'Finishing work'].includes(a.buildWork?.value),
    title: 'How many storeys?',
    options: [o('Single storey'), o('Double storey'), o('Triple storey or more'), o('Not sure yet')],
  },
  {
    id: 'design',
    summary: 'Map and design',
    when: (a) => need(a) === 'build' && !['Renovation or extension', 'Finishing work'].includes(a.buildWork?.value),
    title: 'Do you have an approved map?',
    options: [o('Yes, map is approved'), o('Have a design, not approved yet'), o('No, I need a design')],
  },
  {
    id: 'budget',
    summary: (a) => ({ sell: 'Expected price', rent: 'Monthly budget', rentout: 'Expected rent' })[need(a)] ?? 'Budget',
    when: isNeed('buy', 'sell', 'rent', 'rentout', 'build'),
    title: (a) =>
      ({
        buy: 'What is your budget?',
        sell: 'What price do you expect?',
        rent: 'What is your monthly budget?',
        rentout: 'What rent do you expect per month?',
        build: 'What is your construction budget?',
      })[need(a)],
    options: (a) =>
      ({
        buy: salePrices,
        sell: [...salePrices, o('I need a valuation')],
        rent: monthly,
        rentout: [...monthly, o('I need advice')],
        build: [...['Under 50 Lakh', '50 Lakh to 1 Crore', '1 to 2 Crore', '2 to 5 Crore', 'Above 5 Crore'].map((s) => o(s)), o('Not sure yet')],
      })[need(a)],
  },
  {
    id: 'payment',
    summary: 'Payment',
    when: isNeed('buy', 'invest'),
    title: 'How would you like to pay?',
    options: [o('Full payment'), o('Installments'), o('Open to both')],
  },
  {
    id: 'timeline',
    summary: 'When',
    when: isNeed('buy', 'sell', 'rent', 'rentout', 'build'),
    title: (a) =>
      ({
        buy: 'When are you planning to buy?',
        sell: 'When would you like to sell?',
        rent: 'When do you want to move in?',
        rentout: 'When is it available?',
        build: 'When would you like to start?',
      })[need(a)],
    options: (a) =>
      ({
        buy: [o('Right away'), o('Within 3 months'), o('Within 6 months'), o('Just exploring')],
        sell: [o('As soon as possible'), o('Within 3 months'), o('Just checking the value')],
        rent: [o('This month'), o('Next month'), o('Flexible')],
        rentout: [o('Available now'), o('From next month'), o('Later')],
        build: [o('Right away'), o('Within 3 months'), o('Within 6 months'), o('Still planning')],
      })[need(a)],
  },
  {
    id: 'visitDay',
    summary: 'Day',
    when: isNeed('visit'),
    title: 'Which day suits you?',
    options: [o('Today'), o('Tomorrow'), o('This weekend'), o('Next week')],
  },
  {
    id: 'visitTime',
    summary: 'Time',
    when: isNeed('visit'),
    title: 'What time of day?',
    options: [o('Morning'), o('Afternoon'), o('Evening')],
  },
  { id: 'contact', look: 'contact', title: 'Where can our team reach you?', hint: 'We will call or message you with options that match.' },
];

const resolve = (value, a, ctx) => (typeof value === 'function' ? value(a, ctx) : value);

/** The steps on this visitor's path, given what they have answered so far. */
export function pathFor(answers, ctx = {}) {
  return steps
    .filter((step) => !step.when || step.when(answers, ctx))
    .map((step) => ({
      ...step,
      title: resolve(step.title, answers, ctx),
      summary: resolve(step.summary, answers, ctx),
      options: resolve(step.options, answers, ctx) ?? [],
    }));
}

/** Answering a step drops later answers that no longer fit (their options changed or the step left the path). */
export function answer(answers, stepId, choice, ctx = {}) {
  const changed = answers[stepId]?.value !== choice.value;
  const next = { ...answers, [stepId]: choice };
  if (!changed) return next;
  const order = steps.map((s) => s.id);
  const after = order.slice(order.indexOf(stepId) + 1);
  const kept = { ...next };
  after.forEach((id) => delete kept[id]);
  // Keep answers to later steps whose options did not change (e.g. timeline after a size change)
  const path = pathFor(kept, ctx);
  after.forEach((id) => {
    const prior = answers[id];
    const step = path.find((s) => s.id === id);
    if (prior && step && (step.look === 'location' || step.options.some((opt) => opt.value === prior.value))) kept[id] = prior;
  });
  return kept;
}

/** Answered steps in path order, for the summary panel and the message. */
export function summaryOf(answers, ctx = {}) {
  return pathFor(answers, ctx)
    .filter((step) => step.id !== 'contact' && answers[step.id])
    .map((step) => {
      const { label, detail } = answers[step.id];
      return { id: step.id, label: step.summary, value: detail ? `${label}, ${detail}` : label };
    });
}

/** The WhatsApp message our team receives. */
export function buildMessage(answers, contact, ctx = {}) {
  const lines = Object.fromEntries(summaryOf(answers, ctx).filter((row) => row.id !== 'need').map((row) => [row.label, row.value]));
  return composeMessage(intros[need(answers)] ?? 'Hello, I would like some help with a property.', {
    About: ctx.about,
    ...lines,
    Name: contact.name,
    Phone: contact.phone,
    'Best way to reach me': contact.via,
    Notes: contact.notes,
  });
}

/** Answers implied by the link that opened the page: /apply?need=sell, ?need=invest&project=slug, ?about=... */
export function answersFromLink(params, ctx = {}) {
  const answers = {};
  const service = services.find((s) => s.value === params.get('need'));
  if (service && (!service.needs || ctx[service.needs]?.length)) answers.need = { value: service.value, label: service.label };
  const project = ctx.projects?.find((p) => p.slug === params.get('project'));
  if (project && ['invest', 'visit'].includes(answers.need?.value)) {
    if (answers.need.value === 'visit') answers.visitWhat = { value: 'One of our projects', label: 'One of our projects' };
    answers.project = { value: project.slug, label: project.name };
  }
  return answers;
}

/** Link to the Apply page, optionally preset to a service. */
export function applyPath({ need: value, project, about } = {}) {
  const params = new URLSearchParams();
  if (value) params.set('need', value);
  if (project) params.set('project', project);
  if (about) params.set('about', about);
  const query = params.toString();
  return query ? `/apply?${query}` : '/apply';
}
