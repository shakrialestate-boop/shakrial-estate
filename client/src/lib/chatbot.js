/**
 * Rule-based assistant. No AI service and nothing stored: it reads the site data
 * already in the browser, asks 3-4 short questions, then shows matches and can
 * prepare a WhatsApp message to the team.
 *
 * reply(text, state, data) -> { messages, state }
 * Bot message: { from: 'bot', text, quick?, step?: { index, total }, listings?, projects?, actions?, lead? }
 */
import { budgets, filterProperties, formatPkrShort, locationOf, parseAmount, priceLabel, sortProperties, typeLabels, uniqueValues } from './listings.js';
import { composeMessage } from './whatsapp.js';

export const MENU = ['Buy a property', 'Rent a property', 'Plots', 'Projects and payment plans', 'Book a site visit', 'Talk to the team'];
const AFTER = ["I'm interested", 'Book a site visit', 'Start over'];

export const initialState = { flow: null, slots: {}, pending: null, asked: 0, lastRefs: [], context: {} };

export function greeting() {
  return {
    from: 'bot',
    text: 'Assalam o Alaikum! I will ask a few quick questions, then show you what fits. What are you looking for?',
    quick: MENU,
  };
}

const norm = (s) => ` ${String(s).toLowerCase().replace(/[^a-z0-9.\s]/g, ' ').replace(/\s+/g, ' ').trim()} `;
const has = (text, pattern) => pattern.test(text);

/* ---------- questions ---------- */

function citiesOf(data) {
  return uniqueValues(data.properties, 'city');
}

function question(slot, state, data) {
  const s = state.slots;
  switch (slot) {
    case 'purpose':
      return { text: 'Are you looking to buy or rent?', choices: [['sale', 'Buy'], ['rent', 'Rent']] };
    case 'type':
      return {
        text: 'What kind of property?',
        choices: [...Object.entries(typeLabels).filter(([k]) => !(s.purpose === 'rent' && k === 'plot')), ['any', 'Any type']],
      };
    case 'city':
      return { text: 'Which city?', choices: [...citiesOf(data).map((c) => [c, c]), ['any', 'Any city']] };
    case 'budget':
      return {
        text: s.purpose === 'rent' ? 'What monthly rent suits you?' : 'What is your budget?',
        choices: [...budgets[s.purpose === 'rent' ? 'rent' : 'sale'].map((b) => [b.id, b.label]), ['any', 'Not sure yet']],
      };
    case 'goal':
      return {
        text: s.purpose === 'rent' ? 'Who is it for?' : 'Is it to live in or an investment?',
        choices: s.purpose === 'rent'
          ? [['family', 'My family'], ['self', 'Just me'], ['business', 'My business']]
          : [['live', 'To live in'], ['invest', 'Investment'], ['business', 'Business use']],
      };
    case 'project':
      return { text: 'Which project interests you?', choices: data.projects.map((p) => [p.slug, p.name]) };
    case 'timeline':
      return { text: 'When are you planning to buy?', choices: [['soon', 'Within 3 months'], ['mid', 'In 3 to 6 months'], ['later', 'Just exploring']] };
    case 'info':
      return {
        text: 'What would you like to know first?',
        choices: [['price', 'Price and payment plan'], ['units', 'Unit types and sizes'], ['amenities', 'Amenities'], ['brochure', 'Brochure']],
      };
    case 'help':
      return {
        text: 'What can our team help you with?',
        choices: [['Buying', 'Buying'], ['Renting', 'Renting'], ['Selling or renting out', 'Selling or renting out'], ['A project', 'A project'], ['A site visit', 'A site visit']],
      };
    case 'name':
      return { text: 'Great. What is your name?' };
    case 'phone':
      return { text: 'And your phone number? Our team will use it to reach you.' };
    case 'callTime':
      return { text: 'When is a good time to call?', choices: [['Morning', 'Morning'], ['Afternoon', 'Afternoon'], ['Evening', 'Evening'], ['Any time', 'Any time']] };
    default:
      return { text: '' };
  }
}

/** Slots still to ask, in order. A search always asks at least 3 questions. */
function plan(state, data) {
  const s = state.slots;
  const missing = (list) => list.filter((k) => s[k] === undefined);
  if (state.flow === 'search') {
    const list = missing(['purpose', 'type', 'city', 'budget']).filter((k) => !(k === 'city' && citiesOf(data).length < 2));
    if (state.asked + list.length < 3 && s.goal === undefined) list.push('goal');
    return list;
  }
  if (state.flow === 'project') {
    return missing([...(data.projects.length > 1 ? ['project'] : []), 'goal', 'timeline', 'info']);
  }
  if (state.flow === 'lead') return missing(['help', 'name', 'phone', 'callTime']);
  return [];
}

/* ---------- reading answers ---------- */

const keywords = {
  purpose: [['rent', /\b(rent|rental|kiraya|lease|tenant)\b/], ['sale', /\b(buy|purchase|sale|kharid|own)\b/]],
  type: [
    ['house', /\b(houses?|homes?|villas?|ghar|bungalows?)\b/],
    ['apartment', /\b(apartments?|flats?|penthouse)\b/],
    ['plot', /\b(plots?|land|zameen)\b/],
    ['commercial', /\b(shops?|commercial|plaza|office space)\b/],
    ['any', /\b(any|all|anything|not sure|doesn t matter)\b/],
  ],
  goal: [['invest', /\b(invest|investment|return|profit)\b/], ['live', /\b(live|living|family home|stay)\b/], ['business', /\b(business|office|shop)\b/], ['family', /\b(family)\b/], ['self', /\b(me|myself|single)\b/]],
  timeline: [['soon', /\b(soon|now|asap|month|urgent|this year)\b/], ['later', /\b(explor|later|just looking|not sure)\b/]],
  info: [['price', /\b(price|cost|payment|plan|instal|qist|rate)\b/], ['units', /\b(unit|size|bed|type)\b/], ['amenities', /\b(amenit|facilit|gym|pool|parking)\b/], ['brochure', /\b(brochure|pdf|catalog)\b/]],
};

function cityFrom(text, data) {
  const cities = citiesOf(data);
  const direct = cities.find((c) => text.includes(` ${c.toLowerCase()} `));
  if (direct) return direct;
  if (has(text, /\b(isb|islamabad)\b/) && cities.includes('Islamabad')) return 'Islamabad';
  if (has(text, /\b(rwp|pindi|rawalpindi)\b/) && cities.includes('Rawalpindi')) return 'Rawalpindi';
  return undefined;
}

function projectFrom(text, data) {
  return data.projects.find((p) => {
    const words = norm(p.name).trim().split(' ').filter((w) => w.length > 2);
    return text.includes(norm(p.name).trim()) || words.filter((w) => text.includes(` ${w} `)).length >= Math.min(2, words.length);
  });
}

/** Reads the answer to one question; undefined when the text does not answer it. */
function readAnswer(slot, input, state, data) {
  const text = norm(input);
  const q = question(slot, state, data);
  const chosen = q.choices?.find(([value, label]) => norm(label) === text || norm(value) === text);
  if (chosen) return chosen[0];

  switch (slot) {
    case 'city':
      return cityFrom(text, data) ?? (has(text, /\b(any|anywhere|either|both)\b/) ? 'any' : undefined);
    case 'budget': {
      if (has(text, /\b(any|not sure|no idea|flexible)\b/)) return 'any';
      const amount = parseAmount(input);
      return amount ? { custom: amount } : undefined;
    }
    case 'project':
      return projectFrom(text, data)?.slug;
    case 'name': {
      const name = input.trim();
      return name.length >= 2 && !/\d{3,}/.test(name) ? name.slice(0, 80) : undefined;
    }
    case 'phone':
      return input.replace(/\D/g, '').length >= 7 ? input.trim().slice(0, 30) : undefined;
    case 'help':
    case 'callTime':
      return input.trim().length >= 2 ? input.trim().slice(0, 80) : undefined;
    default:
      return keywords[slot]?.find(([, pattern]) => has(text, pattern))?.[0];
  }
}

/** What a free-text message is about, plus any details it already gives. */
export function parse(input, data) {
  const text = norm(input);
  if (has(text, /\b(sell|rent out|list)\b.*\b(my|our)\b|\bmy (house|plot|property|flat|apartment)\b/)) return { intent: 'seller' };
  const ref = text.match(/\bsh\s?-?\s?(\d{3,})\b/);
  if (ref) return { intent: 'ref', ref: `SH-${ref[1]}` };
  const project = projectFrom(text, data);
  if (project) return { intent: 'project', slots: { project: project.slug } };

  const slots = {};
  const purpose = readAnswer('purpose', input, { slots }, data);
  if (purpose) slots.purpose = purpose;
  const type = keywords.type.slice(0, 4).find(([, p]) => has(text, p))?.[0];
  if (type) slots.type = type;
  if (type === 'plot' && !slots.purpose) slots.purpose = 'sale';
  const city = cityFrom(text, data);
  if (city) slots.city = city;
  const beds = text.match(/(\d+)\s*(bed|bd|br|room|kamr)/);
  if (beds) slots.beds = beds[1];
  const amount = has(text, /\b(crore|cr|lakh|lac|thousand|budget|under|upto|up to)\b/) ? parseAmount(input) : undefined;
  if (amount) slots.budget = { custom: amount };
  if (Object.keys(slots).length) return { intent: 'search', slots };

  if (has(text, /\b(projects?|payment plans?|instal+ments?|qist|booking)\b/)) return { intent: 'project', slots: {} };
  if (has(text, /\b(visit|viewing|site)\b/)) return { intent: 'lead', slots: { help: 'A site visit' } };
  if (has(text, /\b(agent|human|person|someone|talk|speak|team|call me|callback)\b/)) return { intent: 'lead', slots: {} };
  if (has(text, /\b(contact|phone|number|address|offices?|location|where|timings?|hours|email)\b/)) return { intent: 'contact' };
  if (has(text, /\b(services?|documentation|paperwork|legal)\b/)) return { intent: 'services' };
  if (has(text, /\b(thanks?|thank you|shukriya|jazak)\b/)) return { intent: 'thanks' };
  if (has(text, /^ (hi|hello|hey|salam|assalam|aoa|asalam)\b/)) return { intent: 'hello' };
  const faq = bestFaq(text, data.faqs);
  if (faq) return { intent: 'faq', faq };
  return { intent: 'unknown' };
}

function bestFaq(text, faqs) {
  const asked = new Set(text.trim().split(' ').filter((w) => w.length > 2));
  if (asked.size < 2) return null;
  let best = null;
  let bestScore = 0;
  for (const faq of faqs) {
    const words = norm(faq.question).trim().split(' ').filter((w) => w.length > 2);
    const score = words.filter((w) => asked.has(w)).length / Math.max(3, words.length);
    if (score > bestScore) [best, bestScore] = [faq, score];
  }
  return bestScore >= 0.4 ? best : null;
}

/* ---------- running a flow ---------- */

function budgetRange(budget) {
  if (!budget || budget === 'any') return { min: null, max: null, label: '' };
  if (budget.custom) return { min: null, max: budget.custom, label: `Up to ${formatPkrShort(budget.custom)}` };
  const found = [...budgets.sale, ...budgets.rent].find((b) => b.id === budget);
  return found ? { min: found.min, max: found.max, label: found.label } : { min: null, max: null, label: '' };
}

function labelOf(slot, value, state, data) {
  if (value === undefined || value === 'any') return '';
  if (slot === 'budget') return budgetRange(value).label;
  return question(slot, state, data).choices?.find(([v]) => v === value)?.[1] ?? String(value);
}

function ask(state, data, prefix = '') {
  const next = plan(state, data)[0];
  if (!next) return finish(state, data);
  const q = question(next, state, data);
  return {
    messages: [{
      from: 'bot',
      text: prefix ? `${prefix}\n${q.text}` : q.text,
      quick: q.choices?.map(([, label]) => label),
      step: { index: state.asked + 1, total: state.asked + plan(state, data).length },
    }],
    state: { ...state, pending: next },
  };
}

const summary = (p) => ({ ref: p.ref, title: p.title, meta: [locationOf(p), p.size].filter(Boolean).join(' · '), price: priceLabel(p) });

function searchLink(s) {
  const params = new URLSearchParams();
  if (s.type === 'plot') params.set('category', 'plots');
  else if (s.purpose) params.set('category', s.purpose === 'rent' ? 'rent' : 'buy');
  if (s.type && s.type !== 'any' && s.type !== 'plot') params.set('type', s.type);
  if (s.city && s.city !== 'any') params.set('city', s.city);
  if (s.budget && s.budget !== 'any' && !s.budget.custom) params.set('budget', s.budget);
  const q = params.toString();
  return `/properties${q ? `?${q}` : ''}`;
}

function finish(state, data) {
  const s = state.slots;
  const done = { ...state, flow: null, pending: null, asked: 0 };

  if (state.flow === 'search') {
    const range = budgetRange(s.budget);
    const base = {
      purpose: s.purpose,
      type: s.type === 'any' ? '' : s.type,
      city: s.city === 'any' ? '' : s.city ?? '',
      beds: s.beds ?? '',
    };
    const looking = [s.beds && `${s.beds}+ bed`, labelOf('type', s.type, state, data) || 'property', s.purpose === 'rent' ? 'for rent' : 'to buy', s.city && s.city !== 'any' && `in ${s.city}`].filter(Boolean).join(' ');
    const context = { 'Looking for': looking, Budget: range.label, Purpose: labelOf('goal', s.goal, state, data) };
    let results = sortProperties(filterProperties(data.properties, { ...base, minPrice: range.min, maxPrice: range.max }));
    let text = `Here is what fits: ${results.length} ${results.length === 1 ? 'match' : 'matches'}.`;
    if (!results.length && range.label) {
      results = sortProperties(filterProperties(data.properties, base));
      text = results.length ? 'Nothing in that budget right now. These are the closest options:' : '';
    }
    if (!results.length) {
      return {
        messages: [{ from: 'bot', text: `We have no ${looking} listed right now. Our team often has options that are not online yet. Shall I connect you?`, quick: ["I'm interested", 'Start over'] }],
        state: { ...done, lastRefs: [], context },
      };
    }
    const top = results.slice(0, 3);
    return {
      messages: [{ from: 'bot', text, listings: top.map(summary), actions: [{ label: `See all ${results.length}`, to: searchLink(s) }], quick: AFTER }],
      state: { ...done, lastRefs: top.map((p) => p.ref), context },
    };
  }

  if (state.flow === 'project') {
    const p = data.projects.find((item) => item.slug === s.project) ?? data.projects[0];
    const lines = {
      price: [p.price && `Price: ${p.price}`, ...(p.paymentPlan ?? []).map((l) => `• ${l}`)],
      units: [p.unitTypes?.length && `Unit types: ${p.unitTypes.join(', ')}`, p.sizes?.length && `Sizes: ${p.sizes.join(', ')}`],
      amenities: [p.amenities?.length && `Amenities: ${p.amenities.join(', ')}`],
      brochure: [],
    }[s.info]?.filter(Boolean) ?? [];
    const brochure = s.info === 'brochure' && p.brochure?.url;
    const body = lines.length ? lines.join('\n') : brochure ? 'Here is the brochure.' : 'Our team will share these details with you.';
    const context = { 'Interested in': p.name, Purpose: labelOf('goal', s.goal, state, data), Timeline: labelOf('timeline', s.timeline, state, data) };
    return {
      messages: [{
        from: 'bot',
        text: `${p.name}${p.status ? ` (${p.status})` : ''}\n${body}`,
        actions: [{ label: 'View project', to: `/projects/${p.slug}` }, ...(brochure ? [{ label: 'Open brochure', href: brochure }] : [])],
        quick: AFTER,
      }],
      state: { ...done, lastRefs: [], context },
    };
  }

  // lead
  const lead = { ...state.context, 'Help with': s.help, name: s.name, phone: s.phone, callTime: s.callTime, refs: state.lastRefs };
  return {
    messages: [{ from: 'bot', text: 'All set! Tap below to send your details to our team on WhatsApp. Nothing is saved on this website.', lead, quick: ['Start over'] }],
    state: { ...done, slots: {}, lead },
  };
}

function start(flow, slots, state, data, prefix) {
  if (flow === 'project' && !data.projects.length) {
    return { messages: [{ from: 'bot', text: 'Project details are being added. Our team can share prices and payment plans.', quick: ['Talk to the team'] }], state };
  }
  const keep = flow === 'lead' ? { lastRefs: state.lastRefs, context: state.context } : {};
  return ask({ ...initialState, ...keep, flow, slots: { ...slots } }, data, prefix);
}

/** The WhatsApp message to the company, built from what the visitor shared. */
export function leadMessage(lead, origin = '') {
  const { name, phone, callTime, refs = [], ...context } = lead;
  return composeMessage('Hello, I would like to talk to your team. (Sent from the website assistant)', {
    Name: name,
    Phone: phone,
    'Best time to call': callTime,
    ...context,
    Listings: refs.map((ref) => `${ref} ${origin}/properties/${ref}`).join('\n'),
  });
}

function contactMessage(data) {
  const { phones = [], emails = [], offices = [] } = data.settings;
  const lines = [
    ...phones.map((p) => `Phone: ${p}`),
    ...emails.map((e) => `Email: ${e}`),
    ...offices.filter((o) => o.address).map((o) => `${o.name || 'Office'}: ${o.address}${o.timings ? ` (${o.timings})` : ''}`),
  ];
  return {
    from: 'bot',
    text: lines.length ? `You can reach us here:\n${lines.join('\n')}` : 'Our contact details are being added. Leave your name and number and our team will get back to you.',
    actions: phones[0] ? [{ label: 'Call', href: `tel:${phones[0].replace(/[^\d+]/g, '')}` }] : [],
    quick: ['Talk to the team', 'Buy a property'],
  };
}

const menu = {
  'Buy a property': ['search', { purpose: 'sale' }],
  'Rent a property': ['search', { purpose: 'rent' }],
  Plots: ['search', { purpose: 'sale', type: 'plot' }],
  'Projects and payment plans': ['project', {}],
  'Book a site visit': ['lead', { help: 'A site visit' }],
  'Talk to the team': ['lead', {}],
  "I'm interested": ['lead', {}],
};

function handle(parsed, state, data) {
  switch (parsed.intent) {
    case 'hello':
      return { messages: [greeting()], state: { ...initialState } };
    case 'thanks':
      return { messages: [{ from: 'bot', text: 'You are welcome! Anything else?', quick: MENU }], state };
    case 'seller':
      return {
        messages: [{ from: 'bot', text: 'We can help you sell or rent out your property. Answer a few quick questions and it opens in WhatsApp for our team.', actions: [{ label: 'Sell or rent out', to: '/apply?need=sell' }], quick: ['Talk to the team'] }],
        state,
      };
    case 'ref': {
      const p = data.properties.find((item) => item.ref === parsed.ref);
      if (!p) return { messages: [{ from: 'bot', text: `I could not find ${parsed.ref}. It may have been sold or removed.`, quick: MENU }], state };
      return {
        messages: [{ from: 'bot', text: 'Here it is:', listings: [summary(p)], quick: AFTER }],
        state: { ...state, lastRefs: [p.ref], context: { 'Interested in': `${p.title} (${p.ref})` } },
      };
    }
    case 'search':
      return start('search', parsed.slots, state, data);
    case 'project':
      return start('project', parsed.slots, state, data);
    case 'lead':
      return start('lead', parsed.slots, state, data);
    case 'contact':
      return { messages: [contactMessage(data)], state };
    case 'services':
      return {
        messages: [{
          from: 'bot',
          text: data.services.length ? `We help with:\n${data.services.map((s) => `• ${s.title}`).join('\n')}` : 'We help you buy, sell and rent property, with paperwork and site visits.',
          actions: [{ label: 'Our services', to: '/services' }],
          quick: ['Talk to the team'],
        }],
        state,
      };
    case 'faq':
      return { messages: [{ from: 'bot', text: parsed.faq.answer, quick: ['Talk to the team', 'Buy a property'] }], state };
    default:
      return {
        messages: [{ from: 'bot', text: 'I am not sure about that one. Pick an option, or try "house in Islamabad under 3 crore".', quick: MENU }],
        state,
      };
  }
}

export function reply(input, state, data) {
  const text = input.trim();
  if (!text) return { messages: [], state };
  if (text === 'Start over') return { messages: [greeting()], state: { ...initialState } };

  if (menu[text]) {
    const [flow, slots] = menu[text];
    return start(flow, slots, state, data);
  }

  if (state.pending) {
    const value = readAnswer(state.pending, text, state, data);
    if (value !== undefined) {
      const next = { ...state, slots: { ...state.slots, [state.pending]: value }, pending: null, asked: state.asked + 1 };
      if (state.pending === 'purpose' && value === 'rent' && next.slots.type === 'plot') delete next.slots.type;
      return ask(next, data);
    }
    // Not an answer: maybe a new request; otherwise ask again
    const parsed = parse(text, data);
    if (!['unknown', 'hello', 'thanks', 'faq'].includes(parsed.intent) && !(parsed.intent === 'search' && state.flow === 'search')) {
      return handle(parsed, state, data);
    }
    if (parsed.intent === 'search') {
      return ask({ ...state, slots: { ...state.slots, ...parsed.slots }, pending: null }, data);
    }
    return ask({ ...state, pending: null }, data, 'Sorry, I did not catch that.');
  }

  return handle(parse(text, data), state, data);
}
