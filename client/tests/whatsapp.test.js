import test from 'node:test';
import assert from 'node:assert/strict';
import { whatsappDigits, whatsappUrl } from '../src/lib/whatsapp.js';

test('local Pakistani numbers become international for wa.me', () => {
  for (const input of ['03005011917', '0300 5011917', '0300-501-1917', '3005011917', '+92 300 5011917', '923005011917', '00923005011917', '+92 (0)300 5011917']) {
    assert.equal(whatsappDigits(input), '923005011917', input);
  }
});

test('other international numbers are left as typed', () => {
  assert.equal(whatsappDigits('+44 7700 900123'), '447700900123');
  assert.equal(whatsappDigits('+971 50 123 4567'), '971501234567');
});

test('whatsappUrl builds the link and hides empty numbers', () => {
  assert.equal(whatsappUrl('03005011917', 'Hi there'), 'https://wa.me/923005011917?text=Hi%20there');
  assert.equal(whatsappUrl('03005011917'), 'https://wa.me/923005011917');
  assert.equal(whatsappUrl(''), null);
  assert.equal(whatsappUrl(undefined), null);
});
