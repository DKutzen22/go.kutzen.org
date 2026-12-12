import { readFileSync } from 'node:fs';
import path from 'node:path';

const LINKS_PATH = path.resolve(process.cwd(), 'links.json');
const SLUG_RE = /^[a-z0-9][a-z0-9._-]*$/;
const RESERVED = new Set(['robots.txt', 'qr']);

const raw = JSON.parse(readFileSync(LINKS_PATH, 'utf8'));
if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
  console.error('links.json must be a JSON object mapping slug -> URL.');
  process.exit(1);
}

let errors = 0;
for (const [slug, target] of Object.entries(raw)) {
  if (!SLUG_RE.test(slug)) {
    console.error(`Invalid slug "${slug}": must match ${SLUG_RE}`);
    errors++;
  }
  if (RESERVED.has(slug)) {
    console.error(`Reserved slug "${slug}" cannot be used.`);
    errors++;
  }
  if (typeof target !== 'string') {
    console.error(`Target for "${slug}" must be a string URL.`);
    errors++;
    continue;
  }
  try {
    const u = new URL(target);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') {
      console.error(`Target for "${slug}" must use http or https: ${target}`);
      errors++;
    }
  } catch {
    console.error(`Invalid URL for "${slug}": ${target}`);
    errors++;
  }
}

if (errors > 0) {
  process.exit(1);
}

console.log(`Validated ${Object.keys(raw).length} routes in links.json.`);
