import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

/**
 * Copies the passport reader's engine (tesseract.js worker and its WebAssembly core) from node_modules into
 * public/ocr, so the browser loads it from this site and never from a CDN. Only the LSTM builds are copied
 * (the reader runs the LSTM engine only). Files already in place with the same size are left alone.
 * The model itself (public/ocr/lang) is committed.
 */
export function copyOcrAssets(siteDir: string): void {
  const require = createRequire(join(siteDir, 'package.json'));
  const tesseractDir = dirname(require.resolve('tesseract.js/package.json'));
  const coreDir = dirname(createRequire(join(tesseractDir, 'package.json')).resolve('tesseract.js-core/package.json'));
  const out = resolve(siteDir, 'public/ocr');
  const files: [string, string][] = [
    [join(tesseractDir, 'dist/worker.min.js'), join(out, 'worker.min.js')],
    ...['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js'].map(
      (name): [string, string] => [join(coreDir, name), join(out, 'core', name)],
    ),
  ];
  for (const [from, to] of files) {
    if (existsSync(to) && statSync(to).size === statSync(from).size) continue;
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
}
