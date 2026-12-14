/**
 * API tests against a real MongoDB (database "shakrial_test", dropped at the start).
 * Needs MongoDB running locally: npm test
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import bcrypt from 'bcryptjs';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET ||= 'test-secret-that-is-long-enough-for-the-check-0123456789';
const { connectDb, disconnectDb } = await import('../src/db.js');
const { createApp } = await import('../src/app.js');
const { default: Admin } = await import('../src/models/Admin.js');
const { UPLOAD_DIR } = await import('../src/lib/storage.js');
const mongoose = (await import('mongoose')).default;

const uri = (process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/shakrial_test');
let app;
let agent;

before(async () => {
  await connectDb(uri);
  await mongoose.connection.dropDatabase();
  await Admin.create({ email: 'admin@test.local', passwordHash: await bcrypt.hash('CorrectHorse123', 4) });
  app = createApp();
  agent = request.agent(app);
});
after(disconnectDb);

test('admin routes need a login', async () => {
  const res = await request(app).get('/api/admin/properties');
  assert.equal(res.status, 401);
});

test('wrong password is rejected, right one sets an httpOnly cookie', async () => {
  assert.equal((await agent.post('/api/auth/login').send({ email: 'admin@test.local', password: 'nope' })).status, 401);
  const res = await agent.post('/api/auth/login').send({ email: 'ADMIN@test.local', password: 'CorrectHorse123' });
  assert.equal(res.status, 200);
  const cookie = res.headers['set-cookie'].join(';');
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Strict/i);
  assert.equal((await agent.get('/api/auth/me')).body.email, 'admin@test.local');
});

test('cross-site writes are blocked', async () => {
  const res = await agent.post('/api/admin/services').set('Origin', 'https://evil.example').send({ title: 'X service' });
  assert.equal(res.status, 403);
});

test('property: validation, ID, publish filter and public feed', async () => {
  const bad = await agent.post('/api/admin/properties').send({ title: 'x' });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.issues.some((i) => i.path === 'purpose'));

  const made = await agent.post('/api/admin/properties').send({
    title: 'Test House', purpose: 'sale', type: 'house', city: 'Islamabad', beds: '4', price: '', features: ['Garden', ''],
    mapUrl: 'javascript:alert(1)',
  });
  assert.equal(made.status, 400, 'javascript: links are refused');

  const ok = await agent.post('/api/admin/properties').send({
    title: 'Test House', purpose: 'sale', type: 'house', city: 'Islamabad', beds: '4', price: '', features: ['Garden', ''],
  });
  assert.equal(ok.status, 201);
  assert.match(ok.body.ref, /^SH-\d+$/);
  assert.equal(ok.body.price, null);
  assert.equal(ok.body.beds, 4);
  assert.deepEqual(ok.body.features, ['Garden']);

  await agent.post('/api/admin/properties').send({ title: 'Hidden one', purpose: 'rent', type: 'apartment', city: 'Rawalpindi', published: false });
  const site = await request(app).get('/api/site');
  assert.equal(site.status, 200);
  assert.deepEqual(site.body.properties.map((p) => p.title), ['Test House']);
  assert.equal(site.body.properties[0].isSample, undefined);
});

test('project needs a price or payment plan before publishing', async () => {
  const draft = await agent.post('/api/admin/projects').send({ name: 'Time Square Residence' });
  assert.equal(draft.status, 201);
  assert.equal(draft.body.slug, 'time-square-residence');
  const live = await agent.put(`/api/admin/projects/${draft.body.id}`).send({ name: 'Time Square Residence', published: true });
  assert.equal(live.status, 400);
  const fixed = await agent.put(`/api/admin/projects/${draft.body.id}`).send({ name: 'Time Square Residence', published: true, paymentPlan: ['25% down'] });
  assert.equal(fixed.status, 200);
  assert.equal(fixed.body.slug, 'time-square-residence');
});

test('PATCH updates one field and still enforces the rules', async () => {
  const p = await agent.post('/api/admin/projects').send({ name: 'Patch Project' });
  assert.equal((await agent.patch(`/api/admin/projects/${p.body.id}`).send({ published: true })).status, 400);
  const ok = await agent.patch(`/api/admin/projects/${p.body.id}`).send({ price: 'PKR 1 Crore', published: true });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.name, 'Patch Project');
  assert.equal(ok.body.published, true);
});

test('at most 10 FAQs', async () => {
  for (let i = 0; i < 10; i += 1) {
    assert.equal((await agent.post('/api/admin/faqs').send({ question: `Question ${i}?`, answer: 'Answer' })).status, 201);
  }
  assert.equal((await agent.post('/api/admin/faqs').send({ question: 'One more?', answer: 'No' })).status, 400);
});

test('settings: WhatsApp number is cleaned and validated', async () => {
  const bad = await agent.put('/api/admin/settings').send({ whatsappNumber: '123' });
  assert.equal(bad.status, 400);
  const ok = await agent.put('/api/admin/settings').send({ whatsappNumber: '+92 300 000 0000', phones: ['+92 300 0000000'] });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.whatsappNumber, '923000000000');
  assert.equal((await request(app).get('/api/site')).body.settings.whatsappNumber, '923000000000');
});

test('settings: office social links are saved, empty rows dropped, unknown platforms rejected', async () => {
  const bad = await agent.put('/api/admin/settings').send({
    whatsappNumber: '', offices: [{ name: 'Head Office', socials: [{ platform: 'myspace', url: 'https://example.com' }] }],
  });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.issues.some((i) => i.path === 'offices.0.socials.0.platform'));

  const ok = await agent.put('/api/admin/settings').send({
    whatsappNumber: '',
    offices: [{ name: 'Head Office', socials: [{ platform: 'facebook', url: 'https://facebook.com/shakrial' }, { platform: 'instagram', url: '' }] }],
  });
  assert.equal(ok.status, 200);
  const office = (await request(app).get('/api/site')).body.settings.offices[0];
  assert.deepEqual(office.socials, [{ platform: 'facebook', url: 'https://facebook.com/shakrial' }]);
});

test('project: page links need a title and a link; empty rows are dropped', async () => {
  const base = { name: 'Links Tower', price: 'PKR 1 Crore', published: true };
  const bad = await agent.post('/api/admin/projects').send({ ...base, links: [{ title: '', url: '' }, { title: '', url: '/contact' }] });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.issues.some((i) => i.path === 'links.1.title'));

  const made = await agent.post('/api/admin/projects').send({
    ...base, links: [{ title: 'Location map', url: 'https://maps.google.com/?q=x' }, { title: '', url: '' }, { title: 'Contact', url: '/contact' }],
  });
  assert.equal(made.status, 201);
  const project = (await request(app).get('/api/site')).body.projects.find((p) => p.name === 'Links Tower');
  assert.deepEqual(project.links, [{ title: 'Location map', url: 'https://maps.google.com/?q=x' }, { title: 'Contact', url: '/contact' }]);
});

test('completed projects: validation, show/hide and public feed', async () => {
  assert.equal((await agent.post('/api/admin/completed-projects').send({ name: '' })).status, 400);
  const made = await agent.post('/api/admin/completed-projects').send({ name: 'Old Tower', location: 'Islamabad', completedIn: '2019' });
  assert.equal(made.status, 201);
  assert.equal(made.body.published, true);
  let feed = (await request(app).get('/api/site')).body.completedProjects;
  assert.deepEqual(feed.map((p) => [p.name, p.completedIn]), [['Old Tower', '2019']]);
  assert.equal('published' in feed[0], false);

  assert.equal((await agent.patch(`/api/admin/completed-projects/${made.body.id}`).send({ published: false })).status, 200);
  feed = (await request(app).get('/api/site')).body.completedProjects;
  assert.equal(feed.length, 0);
  assert.equal((await agent.delete(`/api/admin/completed-projects/${made.body.id}`)).status, 204);
});

test('completed projects: home page flag and social links', async () => {
  const bad = await agent.post('/api/admin/completed-projects').send({ name: 'Social Tower', socials: [{ platform: 'myspace', url: 'https://a.b' }] });
  assert.equal(bad.status, 400);
  const made = await agent.post('/api/admin/completed-projects').send({
    name: 'Social Tower', onHome: true,
    socials: [{ platform: 'instagram', url: 'https://instagram.com/p/abc' }, { platform: 'facebook', url: '' }],
  });
  assert.equal(made.status, 201);
  const item = (await request(app).get('/api/site')).body.completedProjects.find((p) => p.name === 'Social Tower');
  assert.equal(item.onHome, true);
  assert.deepEqual(item.socials, [{ platform: 'instagram', url: 'https://instagram.com/p/abc' }]);
  const plain = await agent.post('/api/admin/completed-projects').send({ name: 'Plain Tower' });
  assert.equal(plain.body.onHome, false);
  await agent.delete(`/api/admin/completed-projects/${made.body.id}`);
  await agent.delete(`/api/admin/completed-projects/${plain.body.id}`);
});

test('societies: consultant details are required and reach the public feed', async () => {
  assert.equal((await agent.post('/api/admin/societies').send({ name: 'DHA Phase 2', consultantName: 'Ali' })).status, 400);
  assert.equal((await agent.post('/api/admin/societies').send({ name: 'DHA Phase 2', consultantName: 'Ali', consultantPhone: '0300' })).status, 400);
  assert.equal((await agent.post('/api/admin/societies').send({ name: 'DHA Phase 2', consultantName: 'Ali', consultantPhone: 'call me' })).status, 400);
  const made = await agent.post('/api/admin/societies').send({ name: 'DHA Phase 2', kind: 'society', location: 'Islamabad', consultantName: 'Ali Khan', consultantPhone: '0300 1234567' });
  assert.equal(made.status, 201);
  const sector = await agent.post('/api/admin/societies').send({ name: 'G-13', kind: 'sector', consultantName: 'Sara', consultantPhone: '+92 321-7654321', order: 1 });
  assert.equal(sector.status, 201);
  let feed = (await request(app).get('/api/site')).body.societies;
  assert.deepEqual(feed.map((s) => [s.name, s.kind, s.consultantPhone]), [['DHA Phase 2', 'society', '0300 1234567'], ['G-13', 'sector', '+92 321-7654321']]);
  assert.equal('published' in feed[0], false);
  assert.equal((await agent.patch(`/api/admin/societies/${sector.body.id}`).send({ published: false })).status, 200);
  feed = (await request(app).get('/api/site')).body.societies;
  assert.equal(feed.length, 1);
  await agent.delete(`/api/admin/societies/${made.body.id}`);
  await agent.delete(`/api/admin/societies/${sector.body.id}`);
});

test('image upload is converted to WebP; removed photos are deleted', async () => {
  const png = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: '#88aacc' } }).png().toBuffer();
  const up = await agent.post('/api/admin/uploads?kind=image').attach('file', png, 'photo.png');
  assert.equal(up.status, 201);
  assert.match(up.body.url, /\.webp$/);
  assert.ok(up.body.blurhash.length > 10, 'blurhash returned');
  const file = path.join(UPLOAD_DIR, path.basename(up.body.url));
  const meta = await sharp(file).metadata();
  assert.equal(meta.width, 2000);

  const notPdf = await agent.post('/api/admin/uploads?kind=document').attach('file', png, 'brochure.pdf');
  assert.equal(notPdf.status, 400);

  const p = await agent.post('/api/admin/properties').send({ title: 'With photo', purpose: 'rent', type: 'house', city: 'Islamabad', photos: [up.body] });
  assert.equal(p.status, 201);
  const cleared = await agent.put(`/api/admin/properties/${p.body.id}`).send({ ...p.body, photos: [] });
  assert.equal(cleared.status, 200);
  assert.equal(fs.existsSync(file), false, 'file removed from storage');
});

test('more than 8 photos is refused', async () => {
  const photos = Array.from({ length: 9 }, (_, i) => ({ url: `/uploads/x${i}.webp`, publicId: '' }));
  const res = await agent.post('/api/admin/properties').send({ title: 'Too many', purpose: 'sale', type: 'house', city: 'Islamabad', photos });
  assert.equal(res.status, 400);
});

test('password change logs out the old session', async () => {
  const other = request.agent(app);
  await other.post('/api/auth/login').send({ email: 'admin@test.local', password: 'CorrectHorse123' });
  assert.equal((await agent.post('/api/auth/password').send({ current: 'CorrectHorse123', next: 'NewPassword456' })).status, 204);
  assert.equal((await other.get('/api/auth/me')).status, 401);
  assert.equal((await agent.get('/api/auth/me')).status, 200);
  await agent.post('/api/auth/logout');
  assert.equal((await agent.get('/api/auth/me')).status, 401);
});

test('unknown API path is a JSON 404', async () => {
  const res = await request(app).get('/api/nothing-here');
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'Not found');
});

