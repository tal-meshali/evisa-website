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

/**
 * Every module specifier in a file: static `import … from '…'` / `"…"`, side-effect `import '…'`,
 * `export … from`, dynamic `import('…')` and `require('…')`, with single quotes, double quotes or
 * back-ticks (review S7).
 */
export function specifiers(source: string): string[] {
  // comments may mention a module in back-ticks; they import nothing
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"`])\/\/.*$/gm, '$1');
  const re = /(?:\bfrom|\bimport)\s*\(?\s*(['"`])([^'"`]+)\1|\brequire\s*\(\s*(['"`])([^'"`]+)\3/g;
  return [...code.matchAll(re)].map((m) => (m[2] ?? m[4]) as string);
}

const FORBIDDEN_MODULE = /^node:|^(fs|fs\/promises|http|https|http2|net|child_process|dgram|tls|dns|os|worker_threads|cluster|module|vm)$|playwright|puppeteer|selenium|webdriver|^\.\.\/\.\.\/test|\/test\//;
const ALLOWED_PACKAGES = ['zod', '@evisa/countries', '@evisa/core'];

describe('src is pure', () => {
  it('the import scanner sees every form of import (double quotes, require, dynamic import)', () => {
    const sample = [
      `import "node:fs";`,
      `import x from "node:http";`,
      `const n = await import('node:net');`,
      `const f = require('fs');`,
      `const g = require ( "child_process" );`,
      `export { y } from './y';`,
      'const z = await import(`node:dns`);',
      `import type { T } from '@evisa/countries';`,
      `/** values come from \`opts.overrides\` */ // see \`node:os\``,
    ].join('\n');
    expect(specifiers(sample)).toEqual(['node:fs', 'node:http', 'node:net', 'fs', 'child_process', './y', 'node:dns', '@evisa/countries']);
    for (const bad of ['node:fs', 'node:http', 'node:net', 'fs', 'child_process', 'node:dns']) expect(bad).toMatch(FORBIDDEN_MODULE);
  });

  it('imports nothing that does I/O, no browser driver, and nothing from test/', () => {
    const files = sources(SRC);
    expect(files.length).toBeGreaterThan(8);
    for (const file of files) {
      const code = fs.readFileSync(file, 'utf8');
      for (const from of specifiers(code)) {
        expect(from, file).not.toMatch(FORBIDDEN_MODULE);
        expect(from.startsWith('.') || ALLOWED_PACKAGES.includes(from), `${file} imports ${from}`).toBe(true);
      }
      expect(code, file).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|process\.env|localStorage|sessionStorage|indexedDB|console\.(log|info|warn|error|debug)|\beval\s*\(|new\s+Function\s*\(/);
    }
  });

  it('the mock-only stand-in for the person is not reachable from the package entry', () => {
    const index = fs.readFileSync(path.join(SRC, 'index.ts'), 'utf8');
    expect(index).not.toMatch(/test\/|stand-in|mock-only/);
    // N2: the package exports only its entry and the targets entry, so neither tests nor helpers leak
    const pkgExports = JSON.parse(fs.readFileSync(path.join(SRC, '..', 'package.json'), 'utf8')).exports;
    expect(pkgExports).toEqual({ '.': './src/index.ts', './targets': './src/targets/index.ts' });
    expect(specifiers(index).filter((s) => s.includes('targets'))).toEqual([]);
    const pkg = JSON.parse(fs.readFileSync(path.join(SRC, '..', 'package.json'), 'utf8'));
    expect(JSON.stringify({ ...pkg.dependencies, ...pkg.devDependencies })).not.toMatch(/playwright|puppeteer|selenium/);
  });
});
