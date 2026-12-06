/**
 * Creates or updates the admin account and fills in the facts the client gave
 * (Google form, 2 Dec 2026). Safe to run again: it never overwrites edits made in admin.
 */
import bcrypt from 'bcryptjs';
import { connectDb, disconnectDb } from '../src/db.js';
import Admin from '../src/models/Admin.js';
import Project from '../src/models/Project.js';
import { getSettings } from '../src/models/Settings.js';
import { Partner, Service } from '../src/models/content.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

await connectDb();

if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters) in server/.env, then run again.');
  await disconnectDb();
  process.exit(1);
}

const email = ADMIN_EMAIL.toLowerCase().trim();
const existing = await Admin.findOne({ email });
const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
if (existing) {
  existing.passwordHash = passwordHash;
  existing.tokenVersion += 1;
  await existing.save();
  console.log(`Admin password updated for ${email}`);
} else {
  await Admin.create({ email, passwordHash });
  console.log(`Admin created: ${email}`);
}

// Fill only empty settings fields
const settings = await getSettings();
const defaults = {
  companyName: 'Shakrial Estate & Builders',
  legalName: 'Shakrial Estate & Builders (Pvt.) Ltd.',
  tagline: 'Building Trust. Creating Value. Shaping the Future.',
  aboutText:
    'Shakrial Estate & Builders (Pvt.) Ltd. has been working in real estate since 2002. We help clients buy, sell, rent and manage property across Islamabad and Rawalpindi. We also develop modern residential and commercial high-rise projects. From site visits to documentation, our team guides you at each step with honesty and care.',
  privacyText: [
    'DRAFT: review with the client before launch.',
    '',
    'This website does not collect or store the details you type into its forms. When you send an enquiry, your WhatsApp app opens with the message filled in, and you decide whether to send it.',
    '',
    'The chat assistant runs in your browser and does not save your conversation. If you choose to contact us, it prepares a WhatsApp message for you to send.',
    '',
    'Photos and documents on this site are served from our hosting and image provider. We do not use advertising or tracking cookies.',
  ].join('\n'),
};
for (const [key, value] of Object.entries(defaults)) if (!settings[key]) settings[key] = value;
if (!settings.stats?.length) {
  settings.stats = [
    { value: '2002', label: 'Working since' },
    { value: '3', label: 'Offices' },
    { value: '20+', label: 'Team members' },
    { value: '3', label: 'Main cities: Islamabad, Rawalpindi & Dubai' },
  ];
}
await settings.save();

// The three projects, as unpublished drafts: price or payment plan must be added in admin first
const projects = [
  ['time-square-residence', 'Time Square Residence'],
  ['milano-square-residence', 'Milano Square Residence'],
  ['time-square-premium', 'Time Square Premium'],
];
for (const [index, [slug, name]] of projects.entries()) {
  await Project.updateOne({ slug }, { $setOnInsert: { slug, name, order: index, published: false } }, { upsert: true });
}

if (!(await Partner.exists({ name: 'Eelum Builders' }))) await Partner.create({ name: 'Eelum Builders' });

// Services, from the wording in the approved layouts
if (!(await Service.countDocuments())) {
  await Service.insertMany([
    { order: 0, title: 'Buy property', description: 'Houses, apartments and plots in Islamabad and Rawalpindi.' },
    { order: 1, title: 'Sell property', description: 'We help you sell your property or plot.' },
    { order: 2, title: 'Rent', description: 'Find a place to rent, or rent out your property.' },
    { order: 3, title: 'Paperwork and documentation', description: 'We help with paperwork and arrange legal help when required.' },
    { order: 4, title: 'Site visits', description: 'We book site visits at your time.' },
    { order: 5, title: 'Construction projects', description: 'Modern residential and commercial high-rise projects.' },
  ]);
}

console.log('Seed complete. Projects are drafts until you add a price or payment plan in Admin > Projects.');
await disconnectDb();
