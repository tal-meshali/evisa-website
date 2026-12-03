import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * A strict content security policy (no 'unsafe-inline' for styles) is a goal, so nothing in this package
 * may write a style attribute: not in JSX, not in an HTML string, not through the DOM.
 */
const srcDir = dirname(fileURLToPath(import.meta.url));
const self = fileURLToPath(import.meta.url);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const banned: Array<[string, RegExp]> = [
  ['style= attribute or prop', /\bstyle\s*=/],
  ['style object prop', /\bstyle\s*:\s*\{/],
  ['element.style access', /\.style\s*[.[]/],
  ['setAttribute("style")', /setAttribute\(\s*['"]style['"]/],
  ['cssText', /cssText/],
  ['dangerouslySetInnerHTML', /dangerouslySetInnerHTML/],
  ['<style> element', /<style[\s>]/],
];

describe('no inline styles in src/', () => {
  // Shipped code only: test files hold the probes that prove a style prop is refused (no-style-prop.test.tsx)
  const files = walk(srcDir).filter((file) => /\.(tsx?|jsx?|mjs|html)$/.test(file) && !/\.test\.tsx?$/.test(file) && file !== self);

  it('finds the source files', () => {
    expect(files.length).toBeGreaterThan(20);
  });

  it.each(files.map((file) => [relative(srcDir, file), file]))('%s has no inline style', (_name, file) => {
    const text = readFileSync(file, 'utf8');
    const hits = text
      .split('\n')
      .flatMap((line, index) => banned.filter(([, re]) => re.test(line)).map(([what]) => `line ${index + 1}: ${what}: ${line.trim()}`));
    expect(hits).toEqual([]);
  });

  it('the checker itself catches the patterns', () => {
    const samples = ['<div style="color:red">', '<div style={{ color: "red" }} />', 'el.style.color = "red"', "el.setAttribute('style', 'x')", 'const p = { style: { a: 1 } }'];
    for (const sample of samples) {
      expect(banned.some(([, re]) => re.test(sample)), sample).toBe(true);
    }
  });
});

describe('stylesheets', () => {
  const css = (name: string) => readFileSync(join(srcDir, 'styles', name), 'utf8');

  it('index.css imports theme, components and layout, in that order', () => {
    const imports = [...css('index.css').matchAll(/@import\s+'\.\/([\w.-]+)';/g)].map((m) => m[1]);
    expect(imports).toEqual(['theme.css', 'components.css', 'layout.css']);
  });

  it('loads nothing from the network (no Google Fonts link, no remote url)', () => {
    for (const name of ['theme.css', 'components.css', 'layout.css', 'index.css']) {
      expect(css(name), name).not.toMatch(/https?:\/\//);
      expect(css(name), name).not.toMatch(/url\(\s*['"]?(?!var\()/);
    }
  });

  it('theme.css defines the tokens for light and dark, and dark for the device setting', () => {
    const theme = css('theme.css');
    expect(theme).toMatch(/:root, \[data-theme="light"\] \{[^}]*--brand: #24583a;/);
    expect(theme).toMatch(/\[data-theme="dark"\] \{[^}]*--brand: #8fd3a2;/);
    expect(theme).toMatch(/@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme\]\) \{[^}]*--brand: #8fd3a2;/);
    expect(theme).toMatch(/:where\(:root\) \{[^}]*--font-serif:[^}]*--font-sans:/);
  });

  it('components.css still contains the design bundle unchanged', () => {
    const bundle = readFileSync(join(srcDir, '..', '..', '..', 'docs', 'design-source', 'ds', 'discoveryvisas', 'components', 'bundle.css'), 'utf8');
    expect(css('components.css')).toContain(bundle);
  });

  it('layout.css and the additions use logical properties, not left/right', () => {
    const additions = css('components.css').split('Additions (not in the design')[1] ?? '';
    for (const text of [additions, css('layout.css')]) {
      expect(text).not.toMatch(/\b(margin|padding|border)-(left|right)\b/);
      expect(text).not.toMatch(/(^|[\s;{])(left|right)\s*:/);
      expect(text).not.toMatch(/text-align:\s*(left|right)/);
    }
  });
});
