/**
 * Reads the machine-readable zone (the two lines of "<<<" at the bottom of the photo page) from a passport photo,
 * in the browser. The photo never leaves the device: only the two MRZ lines are sent to the server.
 *
 * Engine: tesseract.js (WebAssembly) with an OCR-B model trained for MRZ text. Its worker, core and model are
 * served from this site under /ocr (copied there by scripts/copy-ocr-assets.mjs), never from a CDN.
 * The image is tried in a few crops and turns; a reading counts only when every MRZ check digit matches
 * (`findTd3InText`), so a wrong reading is never returned as a right one.
 */
import { findTd3InText, type Td3Reading } from '@evisa/core';
import { findMrzBoxes, flattenLight } from './mrzLocate';
import type { Worker as OcrWorker } from 'tesseract.js';

export type PassportReadResult = { ok: true; reading: Td3Reading } | { ok: false; reason: 'no_mrz' | 'not_an_image' | 'failed' };
export type ReadProgress = 'loading' | 'reading';

const MRZ_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<';
/** Longest side of the image we hand to the engine: big enough for MRZ characters in a phone photo. */
const WORK_SIZE = 2000;

let workerPromise: Promise<OcrWorker> | null = null;

function getWorker(): Promise<OcrWorker> {
  workerPromise ??= (async () => {
    // A CommonJS package: bundlers put its exports on `default` or on the module itself.
    const mod = await import('tesseract.js');
    const { createWorker } = ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod;
    const LSTM_ONLY = 1;
    const worker = await createWorker('ocrb_int', LSTM_ONLY, {
      workerPath: '/ocr/worker.min.js',
      corePath: '/ocr/core',
      langPath: '/ocr/lang',
      gzip: false,
      // A blob worker would need `blob:` in the content security policy; the file is served from this origin.
      workerBlobURL: false,
    });
    await worker.setParameters({ tessedit_char_whitelist: MRZ_CHARS, preserve_interword_spaces: '0' });
    return worker;
  })().catch((error: unknown) => {
    workerPromise = null;
    throw error;
  });
  return workerPromise;
}

/** Start loading the engine early (on the first hover or focus of the button), so the scan itself is quicker. */
export function warmUpPassportReader(): void {
  void getWorker().catch(() => undefined);
}

async function decode(file: Blob): Promise<ImageBitmap | null> {
  try {
    // EXIF orientation from phone cameras is applied, so "upright" means what the traveler sees.
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return null;
  }
}

/** Draws `bitmap` turned by `degrees` (any angle) at `scale`, on white, sized to the turned picture. */
type Picture = ImageBitmap | HTMLCanvasElement;

function turned(bitmap: Picture, degrees: number, scale: number): HTMLCanvasElement {
  const rad = (degrees * Math.PI) / 180;
  const w = bitmap.width * scale;
  const h = bitmap.height * scale;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad))));
  canvas.height = Math.max(1, Math.round(Math.abs(w * Math.sin(rad)) + Math.abs(h * Math.cos(rad))));
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rad);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, -w / 2, -h / 2, w, h);
  return canvas;
}

/** Luminance of each pixel. */
function grayOf(canvas: HTMLCanvasElement): Uint8ClampedArray {
  const { data } = canvas.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, canvas.width, canvas.height);
  const gray = new Uint8ClampedArray(data.length / 4);
  for (let i = 0, j = 0; i < data.length; i += 4, j++) gray[j] = (data[i]! * 299 + data[i + 1]! * 587 + data[i + 2]! * 114) / 1000;
  return gray;
}

/**
 * The angle (between -45 and 45 degrees) that makes the text lines level: lines of text give the sharpest
 * row-by-row ink profile when they are horizontal. Measured on a small copy; a hand-held photo is rarely level.
 */
function skewOf(bitmap: Picture, range = 44): number {
  const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
  const score = (degrees: number) => {
    const canvas = turned(bitmap, degrees, scale);
    const gray = grayOf(canvas);
    let mean = 0;
    for (const g of gray) mean += g;
    mean /= gray.length;
    const dark = mean * 0.75;
    let previous = 0;
    let total = 0;
    for (let y = 0; y < canvas.height; y++) {
      let row = 0;
      for (let x = 0; x < canvas.width; x++) if (gray[y * canvas.width + x]! < dark) row++;
      total += (row - previous) ** 2;
      previous = row;
    }
    return total;
  };
  let best = 0;
  let bestScore = -1;
  for (let a = -range; a <= range; a += range > 20 ? 3 : 1.5) {
    const v = score(a);
    if (v > bestScore) [best, bestScore] = [a, v];
  }
  const coarse = best;
  for (let a = coarse - 2; a <= coarse + 2; a += 0.5) {
    const v = score(a);
    if (v > bestScore) [best, bestScore] = [a, v];
  }
  return best;
}

/**
 * The image turned level by `degrees`, then the band from `y0` to `y1` (fractions of the height), in gray with a
 * contrast stretch (2nd to 98th percentile), which helps glare and dim photos alike.
 */
function render(bitmap: ImageBitmap, degrees: number, y0: number, y1: number): HTMLCanvasElement {
  const scale = Math.min(1.5, WORK_SIZE / Math.max(bitmap.width, bitmap.height));
  const full = turned(bitmap, degrees, scale);
  const top = Math.round(full.height * y0);
  const height = Math.max(1, Math.round(full.height * (y1 - y0)));
  const canvas = document.createElement('canvas');
  canvas.width = full.width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(full, 0, -top);
  stretch(canvas);
  return canvas;
}

/** Gray copy of a canvas for the locator. */
function grayImage(canvas: HTMLCanvasElement) {
  return { data: grayOf(canvas), width: canvas.width, height: canvas.height };
}

/** A box of `level` (a small copy), cut from the full-size picture with a margin and scaled for the engine. */
function cut(bitmap: ImageBitmap, degrees: number, box: { x: number; y: number; width: number; height: number }, smallScale: number): HTMLCanvasElement {
  const scale = Math.min(1.5, WORK_SIZE / Math.max(bitmap.width, bitmap.height));
  const full = turned(bitmap, degrees, scale);
  const f = scale / smallScale;
  const padX = box.width * 0.04;
  // Room above and below for a box that is still a little tilted; it is levelled on its own below.
  const padY = box.height * 0.5;
  const sx = Math.max(0, (box.x - padX) * f);
  const sy = Math.max(0, (box.y - padY) * f);
  const sw = Math.min(full.width - sx, (box.width + 2 * padX) * f);
  const sh = Math.min(full.height - sy, (box.height + 2 * padY) * f);
  // About 1400 pixels across for 44 characters: some 30 pixels per character, what the engine reads best.
  const out = 1400 / sw;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(sw * out));
  canvas.height = Math.max(1, Math.round(sh * out));
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(full, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  // The whole-picture angle can be off when the background has strong lines; the box is mostly MRZ text, so its
  // own angle is reliable.
  const local = skewOf(canvas, 15);
  const level = Math.abs(local) > 0.4 ? turned(canvas, local, 1) : canvas;
  // Characters are about 30 pixels high here: a window of 61 always reaches paper around the ink.
  const flat = flattenLight({ data: grayOf(level), width: level.width, height: level.height }, 61);
  const lctx = level.getContext('2d', { willReadFrequently: true })!;
  const image = lctx.getImageData(0, 0, level.width, level.height);
  for (let i = 0, j = 0; i < image.data.length; i += 4, j++) image.data[i] = image.data[i + 1] = image.data[i + 2] = flat[j]!;
  lctx.putImageData(image, 0, 0);
  stretch(level);
  return level;
}

/** Gray with a contrast stretch (2nd to 98th percentile), which helps glare and dim photos alike. */
function stretch(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const gray = grayOf(canvas);
  const histogram = new Uint32Array(256);
  for (const g of gray) histogram[g]!++;
  const percentile = (p: number) => {
    const target = gray.length * p;
    let seen = 0;
    for (let v = 0; v < 256; v++) {
      seen += histogram[v]!;
      if (seen >= target) return v;
    }
    return 255;
  };
  const lo = percentile(0.02);
  const hi = Math.max(lo + 1, percentile(0.98));
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = image.data;
  for (let i = 0, j = 0; i < px.length; i += 4, j++) px[i] = px[i + 1] = px[i + 2] = ((gray[j]! - lo) * 255) / (hi - lo);
  ctx.putImageData(image, 0, 0);
}

/**
 * Pictures to try, cheapest and likeliest first: for each turn (upright, upside down, sideways), the boxes the
 * locator found; then, for upright and upside down, the lower half and the whole picture as they are.
 */
function* attempts(bitmap: ImageBitmap, skew: number): Generator<{ canvas: HTMLCanvasElement; psm: '3' | '6'; label: string; group?: string; y: number }> {
  const smallScale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
  for (const turn of [0, 180, 90, 270]) {
    const small = turned(bitmap, skew + turn, smallScale);
    for (const box of findMrzBoxes(grayImage(small))) {
      yield { canvas: cut(bitmap, skew + turn, box, smallScale), psm: '6', label: `box ${turn}`, group: String(turn), y: box.y };
    }
  }
  for (const turn of [0, 180]) {
    yield { canvas: render(bitmap, skew + turn, 0.5, 1), psm: '6', label: `half ${turn}`, y: 0 };
    yield { canvas: render(bitmap, skew + turn, 0, 1), psm: '3', label: `whole ${turn}`, y: 0 };
  }
}

/** Reads the MRZ of the passport in `file`. Resolves `no_mrz` when no crop gives a reading whose check digits match. */
export async function readPassportMrz(file: Blob, onProgress?: (p: ReadProgress) => void): Promise<PassportReadResult> {
  if (!file.type.startsWith('image/')) return { ok: false, reason: 'not_an_image' };
  const bitmap = await decode(file);
  if (!bitmap) return { ok: false, reason: 'not_an_image' };
  try {
    onProgress?.('loading');
    const worker = await getWorker();
    onProgress?.('reading');
    const skew = skewOf(bitmap);
    // Text read from the boxes of one turn, top to bottom: the two lines may have been read from separate boxes.
    const byTurn = new Map<string, { y: number; text: string }[]>();
    for (const attempt of attempts(bitmap, skew)) {
      await worker.setParameters({ tessedit_pageseg_mode: attempt.psm as never });
      const { data } = await worker.recognize(attempt.canvas);
      let reading = findTd3InText(data.text);
      if (!reading && attempt.group) {
        const seen = byTurn.get(attempt.group) ?? [];
        seen.push({ y: attempt.y, text: data.text });
        byTurn.set(attempt.group, seen);
        if (seen.length > 1) reading = findTd3InText([...seen].sort((a, b) => a.y - b.y).map((s) => s.text).join('\n'));
      }
      if (reading) return { ok: true, reading };
    }
    return { ok: false, reason: 'no_mrz' };
  } catch (error) {
    // The engine did not load or run (an old browser, a blocked worker). The error holds no passport data.
    console.warn('passport reader failed', error instanceof Error ? error.message : error);
    return { ok: false, reason: 'failed' };
  } finally {
    bitmap.close();
  }
}
