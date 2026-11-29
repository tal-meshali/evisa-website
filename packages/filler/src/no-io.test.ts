import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/** Every shipped source file of the package (tests excluded). */
function sources(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return sources(p);
    return p.endsWith('.ts') && !p.endsWith('.test.ts') ? [p] : [];
  });
}
const SRC = path.dirname(new URL(import.meta.url).pathname);

describe('src is pure', () => {
  it('imports nothing that does I/O, no browser driver, and nothing from test/', () => {
    const files = sources(SRC);
    expect(files.length).toBeGreaterThan(8);
    for (const file of files) {
      const code = fs.readFileSync(file, 'utf8');
      const imports = [...code.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1] as string);
      for (const from of imports) {
        expect(from, file).not.toMatch(/^node:|^(fs|http|https|net|child_process|dgram|tls)$|playwright|puppeteer|selenium|^\.\.\/\.\.\/test|\/test\//);
        expect(from.startsWith('.') || ['zod', '@evisa/countries'].includes(from), `${file} imports ${from}`).toBe(true);
      }
      expect(code, file).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|WebSocket|process\.env|localStorage|console\.(log|info|warn|error)/);
    }
  });

  it('the mock-only stand-in for the person is not reachable from the package entry', () => {
    const index = fs.readFileSync(path.join(SRC, 'index.ts'), 'utf8');
    expect(index).not.toMatch(/test\/|stand-in|mock-only/);
    const pkg = JSON.parse(fs.readFileSync(path.join(SRC, '..', 'package.json'), 'utf8'));
    expect(JSON.stringify({ ...pkg.dependencies, ...pkg.devDependencies })).not.toMatch(/playwright|puppeteer|selenium/);
  });
});
