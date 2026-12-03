/**
 * Records the hash of every config version the registry holds (current and history) in src/published.json.
 *
 *   pnpm --filter @evisa/countries publish-hashes           # add new versions; refuse a changed one
 *   pnpm --filter @evisa/countries publish-hashes --force   # overwrite a changed hash (drafts only)
 *   pnpm --filter @evisa/countries publish-hashes --init    # start a new file when none exists
 *
 * A {code, version} already in the file with a different hash means the config changed without a
 * version bump. The script refuses: move the old file to src/configs/history/, bump `version`, run again.
 * `--force` is only for a version that no order was ever paid under; the script cannot check that, so it
 * prints a warning for each hash it replaces.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { configHash, listCountryVersions } from '../src/registry';

type Entry = { code: string; version: number; hash: string };

const file = fileURLToPath(new URL('../src/published.json', import.meta.url));
const force = process.argv.includes('--force');
const init = process.argv.includes('--init');

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

let published: Entry[] = [];
if (existsSync(file)) {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    fail(`src/published.json is not valid JSON (${(error as Error).message}). Restore it from version control; it is the history of published hashes.`);
  }
  const ok =
    Array.isArray(parsed) &&
    parsed.every((e) => e && typeof e.code === 'string' && Number.isInteger(e.version) && typeof e.hash === 'string');
  if (!ok) fail('src/published.json does not hold a list of {code, version, hash}. Restore it from version control.');
  published = parsed as Entry[];
} else if (!init) {
  fail('src/published.json is missing. Restore it from version control, or pass --init to start a new history.');
}

const problems: string[] = [];
const configs = listCountryVersions();
for (const config of configs) {
  const hash = configHash(config);
  const existing = published.find((e) => e.code === config.code && e.version === config.version);
  if (!existing) {
    published.push({ code: config.code, version: config.version, hash });
    console.log(`added    ${config.code} v${config.version} ${hash.slice(0, 12)}`);
  } else if (existing.hash === hash) {
    console.log(`same     ${config.code} v${config.version}`);
  } else if (force) {
    existing.hash = hash;
    console.warn(
      `FORCED   ${config.code} v${config.version} ${hash.slice(0, 12)}  WARNING: only right if no order was ever paid under ${config.code} v${config.version}`,
    );
  } else {
    problems.push(
      `${config.code} v${config.version} changed since it was published. Move the old file to src/configs/history/, bump the version, then run this again.`,
    );
  }
}
for (const e of published)
  if (!configs.some((c) => c.code === e.code && c.version === e.version))
    problems.push(`${e.code} v${e.version} is published but the registry no longer holds it. Restore it under src/configs/history/.`);

if (problems.length) fail(problems.join('\n'));

published.sort((a, b) => a.code.localeCompare(b.code) || a.version - b.version);
writeFileSync(file, JSON.stringify(published, null, 2) + '\n');
