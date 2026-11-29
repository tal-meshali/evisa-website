/**
 * Records the hash of every config's current version in src/published.json.
 *
 *   pnpm --filter @evisa/countries publish-hashes           # add new versions; refuse a changed one
 *   pnpm --filter @evisa/countries publish-hashes --force   # overwrite a changed hash (pre-launch drafts only)
 *
 * A {code, version} already in the file with a different hash means the config changed without a
 * version bump. The script refuses: bump `version` in the config, then run it again. Old versions stay
 * in the file as history. `--force` exists for configs that no order was ever paid under.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { configHash, listCountries } from '../src/registry';

type Entry = { code: string; version: number; hash: string };

const file = fileURLToPath(new URL('../src/published.json', import.meta.url));
const force = process.argv.includes('--force');

let published: Entry[] = [];
try {
  published = JSON.parse(readFileSync(file, 'utf8')) as Entry[];
} catch {
  published = [];
}

const problems: string[] = [];
for (const config of listCountries()) {
  const hash = configHash(config);
  const existing = published.find((e) => e.code === config.code && e.version === config.version);
  if (!existing) {
    published.push({ code: config.code, version: config.version, hash });
    console.log(`added    ${config.code} v${config.version} ${hash.slice(0, 12)}`);
  } else if (existing.hash === hash) {
    console.log(`same     ${config.code} v${config.version}`);
  } else if (force) {
    existing.hash = hash;
    console.log(`FORCED   ${config.code} v${config.version} ${hash.slice(0, 12)}`);
  } else {
    problems.push(`${config.code} v${config.version} changed since it was published. Bump its version, then run this again.`);
  }
}

if (problems.length) {
  for (const p of problems) console.error(p);
  process.exit(1);
}

published.sort((a, b) => a.code.localeCompare(b.code) || a.version - b.version);
writeFileSync(file, JSON.stringify(published, null, 2) + '\n');
