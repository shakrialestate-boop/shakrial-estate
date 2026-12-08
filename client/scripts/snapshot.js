/**
 * Build step for the static site: saves GET /api/site into src/data/snapshot.json so the
 * first page shows real content at once, even while the API server is asleep.
 *
 * Set SNAPSHOT_API_URL to the API server (e.g. https://shakrial-api.onrender.com).
 * Unset: removes any old snapshot and the site loads content from the API as before.
 * The API may be cold-starting, so it retries for up to about 2 minutes; if it still
 * fails the build continues without a snapshot rather than failing the deploy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/data/snapshot.json');
const base = (process.env.SNAPSHOT_API_URL || '').trim().replace(/\/+$/, '');

if (!base) {
  fs.rmSync(OUT, { force: true });
  console.log('[snapshot] SNAPSHOT_API_URL not set: building without a content snapshot.');
  process.exit(0);
}

const url = `${base}/api/site`;
const deadline = Date.now() + 120_000;

for (let attempt = 1; ; attempt++) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data || typeof data !== 'object' || !Array.isArray(data.properties)) throw new Error('unexpected response shape');
    fs.writeFileSync(OUT, JSON.stringify(data));
    console.log(`[snapshot] Saved ${url} (${data.properties.length} properties, ${data.projects?.length ?? 0} projects).`);
    break;
  } catch (error) {
    if (Date.now() > deadline) {
      fs.rmSync(OUT, { force: true });
      console.warn(`[snapshot] Could not fetch ${url} (${error.message}). Building without a snapshot.`);
      break;
    }
    console.log(`[snapshot] Attempt ${attempt} failed (${error.message}); the API may be waking up. Retrying...`);
    await new Promise((resolve) => setTimeout(resolve, 5_000));
  }
}
