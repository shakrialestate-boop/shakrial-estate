/**
 * Adds 12 SAMPLE listings so the Properties pages can be tested before real ones exist.
 *   npm run seed:demo            add samples (replaces earlier samples)
 *   npm run seed:demo:clear remove samples only
 */
import { connectDb, disconnectDb } from '../src/db.js';
import Property from '../src/models/Property.js';

await connectDb();
const removed = await Property.deleteMany({ isSample: true });
if (process.argv.includes('--clear')) {
  console.log(`Removed ${removed.deletedCount} sample listings.`);
  await disconnectDb();
  process.exit(0);
}

const rows = [
  ['sale', 'house', 'Islamabad', 5, 4, 45000000],
  ['rent', 'apartment', 'Rawalpindi', 2, 2, 85000],
  ['sale', 'plot', 'Islamabad', null, null, null],
  ['rent', 'apartment', 'Islamabad', 3, 2, 120000],
  ['sale', 'plot', 'Rawalpindi', null, null, 9500000],
  ['sale', 'house', 'Rawalpindi', 4, 3, 32000000],
  ['sale', 'plot', 'Islamabad', null, null, 18000000],
  ['sale', 'house', 'Islamabad', 6, 5, 78000000],
  ['rent', 'apartment', 'Rawalpindi', 1, 1, 45000],
  ['sale', 'commercial', 'Islamabad', null, 2, 60000000],
  ['rent', 'house', 'Rawalpindi', 3, 3, 150000],
  ['sale', 'apartment', 'Islamabad', 2, 2, 21000000],
];

for (const [i, [purpose, type, city, beds, baths, price]] of rows.entries()) {
  await Property.create({
    title: `SAMPLE ${type} ${i + 1}`,
    purpose, type, city, beds, baths, price,
    society: 'Sample society',
    size: 'Sample size',
    description: i === 0 ? 'Sample description. Replace or delete this listing in Admin > Properties.' : '',
    features: i === 0 ? ['Sample feature 1', 'Sample feature 2', 'Sample feature 3'] : [],
    mapUrl: i === 0 ? 'https://www.google.com/maps/search/?api=1&query=Islamabad' : '',
    featured: i < 3,
    isSample: true,
  });
  await new Promise((r) => setTimeout(r, 5)); // distinct "updated" times for sorting
}
console.log(`Added ${rows.length} sample listings (names start with SAMPLE). Remove them with: npm run seed:demo:clear`);
await disconnectDb();
