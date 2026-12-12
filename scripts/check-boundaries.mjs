// Fails if a package imports an internal package it may not depend on (see docs/CONTRACTS.md).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const allowed = {
  countries: [],
  core: ['countries'],
  db: ['core', 'countries'],
  ui: [],
  payments: [],
  emails: [],
  legal: [],
  filler: ['countries', 'core'],
  'portal-runner': [],
};
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  if (f === 'node_modules' || f === 'gallery') return [];
  return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx|mts)$/.test(f) ? [p] : [];
});
let bad = 0;
for (const [pkg, deps] of Object.entries(allowed)) {
  for (const file of walk(`packages/${pkg}`)) {
    for (const m of readFileSync(file, 'utf8').matchAll(/from\s+['"]@evisa\/([a-z]+)/g)) {
      if (m[1] !== pkg && !deps.includes(m[1])) { console.error(`${file}: @evisa/${pkg} may not import @evisa/${m[1]}`); bad++; }
    }
  }
}
if (bad) process.exit(1);
console.log('boundaries ok');
