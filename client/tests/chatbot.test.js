import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, leadMessage, parse, reply } from '../src/lib/chatbot.js';

const data = {
  settings: { phones: ['+92 300 0000000'] },
  properties: [
    { ref: 'SH-1001', title: 'A', purpose: 'sale', type: 'house', city: 'Islamabad', beds: 4, price: 2.5e7, updatedAt: '2' },
    { ref: 'SH-1002', title: 'B', purpose: 'rent', type: 'apartment', city: 'Rawalpindi', beds: 2, price: 85000, updatedAt: '1' },
    { ref: 'SH-1003', title: 'C', purpose: 'sale', type: 'house', city: 'Islamabad', beds: 5, price: 9e7, updatedAt: '3' },
  ],
  projects: [
    { slug: 'time-square-residence', name: 'Time Square Residence', paymentPlan: ['25% down'] },
    { slug: 'milano-square-residence', name: 'Milano Square Residence', price: 'PKR 1 Crore' },
  ],
  faqs: [{ question: 'Do you charge a commission fee?', answer: 'Ask our team.' }],
  services: [],
};

/** Sends messages in order; returns every bot message and the final state. */
function chat(...inputs) {
  let state = initialState;
  const bot = [];
  for (const input of inputs) {
    const r = reply(input, state, data);
    state = r.state;
    bot.push(...r.messages);
  }
  return { bot, state };
}

test('reads details from free text', () => {
  assert.deepEqual(parse('4 bed house in islamabad', data), { intent: 'search', slots: { type: 'house', city: 'Islamabad', beds: '4' } });
  assert.equal(parse('flat for rent in pindi', data).slots.purpose, 'rent');
  assert.equal(parse('tell me about milano square', data).intent, 'project');
  assert.equal(parse('I want to sell my plot', data).intent, 'seller');
  assert.equal(parse('what is your office address', data).intent, 'contact');
  assert.equal(parse('do you charge commission fee', data).intent, 'faq');
});

test('buying asks type, city and budget before showing anything', () => {
  const { bot } = chat('Buy a property', 'House', 'Islamabad', '1 to 3 Crore');
  const questions = bot.filter((m) => m.step);
  assert.equal(questions.length, 3);
  assert.ok(bot.slice(0, 3).every((m) => !m.listings), 'no listings during the questions');
  assert.deepEqual(bot.at(-1).listings.map((l) => l.ref), ['SH-1001']);
  assert.equal(bot.at(-1).actions[0].to, '/properties?category=buy&type=house&city=Islamabad&budget=s2');
});

test('free text still gets at least 3 questions', () => {
  const { bot } = chat('house in islamabad', 'buy', 'not sure', 'investment');
  assert.equal(bot.filter((m) => m.step).length, 3);
  assert.equal(bot.at(-1).listings.length, 2);
});

test('typed budget and an unclear answer', () => {
  const { bot } = chat('Buy a property', 'banana', 'house', 'islamabad', 'under 3 crore');
  assert.match(bot[1].text, /did not catch/);
  assert.deepEqual(bot.at(-1).listings.map((l) => l.ref), ['SH-1001']);
});

test('project flow asks 4 questions, then answers', () => {
  const { bot } = chat('Projects and payment plans', 'Time Square Residence', 'Investment', 'Just exploring', 'Price and payment plan');
  assert.equal(bot.filter((m) => m.step).length, 4);
  assert.match(bot.at(-1).text, /25% down/);
});

test('lead flow collects details for WhatsApp', () => {
  const { bot } = chat('Buy a property', 'House', 'Islamabad', 'Not sure yet', "I'm interested", 'Buying', 'Ali', '12', '0300 1234567', 'Evening');
  const lead = bot.at(-1).lead;
  const text = leadMessage(lead, 'https://example.com');
  assert.match(text, /Name: Ali/);
  assert.match(text, /Phone: 0300 1234567/);
  assert.match(text, /Best time to call: Evening/);
  assert.match(text, /Looking for: House to buy in Islamabad/);
  assert.match(text, /SH-1003 https:\/\/example.com\/properties\/SH-1003/);
});
