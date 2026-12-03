/**
 * Finds where the machine-readable zone is in a level, grayscale picture: two long lines of dense, evenly spaced
 * dark characters. Classic morphology (as in PassportEye): a black-hat filter brings out dark text, the horizontal
 * gradient keeps character edges, a wide closing joins the characters of a line and the two lines together, and
 * the long, flat blobs that remain are the candidates. Pure array work, so it runs (and is tested) without a DOM.
 */

export interface Gray {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Running max (dilate) or min (erode) over a horizontal or vertical window of `size` pixels. */
function slide(src: Uint8ClampedArray, width: number, height: number, size: number, horizontal: boolean, max: boolean): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(src.length);
  const half = Math.floor(size / 2);
  const outer = horizontal ? height : width;
  const inner = horizontal ? width : height;
  const at = (o: number, i: number) => (horizontal ? o * width + i : i * width + o);
  for (let o = 0; o < outer; o++) {
    for (let i = 0; i < inner; i++) {
      let v = max ? 0 : 255;
      const from = Math.max(0, i - half);
      const to = Math.min(inner - 1, i + half);
      for (let k = from; k <= to; k++) {
        const s = src[at(o, k)]!;
        if (max ? s > v : s < v) v = s;
      }
      out[at(o, i)] = v;
    }
  }
  return out;
}

export const dilate = (g: Uint8ClampedArray, w: number, h: number, kw: number, kh: number) => slide(slide(g, w, h, kw, true, true), w, h, kh, false, true);
const erode = (g: Uint8ClampedArray, w: number, h: number, kw: number, kh: number) => slide(slide(g, w, h, kw, true, false), w, h, kh, false, false);
const close = (g: Uint8ClampedArray, w: number, h: number, kw: number, kh: number) => erode(dilate(g, w, h, kw, kh), w, h, kw, kh);

function otsu(values: Uint8ClampedArray): number {
  const histogram = new Float64Array(256);
  for (const v of values) histogram[v]!++;
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * histogram[i]!;
  let sumB = 0;
  let weightB = 0;
  let best = 0;
  let threshold = 127;
  for (let t = 0; t < 256; t++) {
    weightB += histogram[t]!;
    if (weightB === 0) continue;
    const weightF = values.length - weightB;
    if (weightF === 0) break;
    sumB += t * histogram[t]!;
    const between = weightB * weightF * (sumB / weightB - (sum - sumB) / weightF) ** 2;
    if (between > best) [best, threshold] = [between, t];
  }
  return threshold;
}

/**
 * Candidate MRZ boxes, most likely first. `gray` should be about 1000 pixels on its longest side; the kernel
 * sizes scale with the picture's width.
 */
export function findMrzBoxes(gray: Gray): Box[] {
  const { data, width: w, height: h } = gray;
  const unit = Math.max(1, Math.round(Math.max(w, h) / 1000));
  // 1. Black-hat: dark details smaller than the kernel (characters) become bright, flat areas go dark.
  const closed = close(data, w, h, 13 * unit, 5 * unit);
  const hat = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i++) hat[i] = closed[i]! - data[i]!;
  // 2. Horizontal gradient: character strokes, not long horizontal edges such as the page border.
  const grad = new Float32Array(data.length);
  let peak = 1;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = hat[i - w + 1]! + 2 * hat[i + 1]! + hat[i + w + 1]! - hat[i - w - 1]! - 2 * hat[i - 1]! - hat[i + w - 1]!;
      const v = Math.abs(gx);
      grad[i] = v;
      if (v > peak) peak = v;
    }
  }
  const edges = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i++) edges[i] = (grad[i]! * 255) / peak;
  // 3. Join the characters of a line, threshold, then join the two lines and drop specks.
  const joined = close(edges, w, h, 21 * unit, 5 * unit);
  const t = otsu(joined);
  let mask: Uint8ClampedArray = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i++) mask[i] = joined[i]! > t ? 255 : 0;
  mask = close(mask, w, h, 21 * unit, 15 * unit);
  mask = erode(mask, w, h, 5 * unit, 5 * unit);

  // 4. Connected blobs; keep the long, flat ones.
  const label = new Int32Array(data.length);
  const boxes: (Box & { fill: number })[] = [];
  const stack: number[] = [];
  let next = 0;
  for (let start = 0; start < mask.length; start++) {
    if (mask[start] === 0 || label[start] !== 0) continue;
    next++;
    let x0 = w, y0 = h, x1 = 0, y1 = 0, count = 0;
    stack.push(start);
    label[start] = next;
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % w, y = (i - x) / w;
      count++;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      for (const n of [i - 1, i + 1, i - w, i + w]) {
        if (n < 0 || n >= mask.length || label[n] !== 0 || mask[n] === 0) continue;
        if ((n === i - 1 && x === 0) || (n === i + 1 && x === w - 1)) continue;
        label[n] = next;
        stack.push(n);
      }
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    if (bw / bh >= 4 && bw >= w * 0.2) boxes.push({ x: x0, y: y0, width: bw, height: bh, fill: count / (bw * bh) });
  }
  // The two MRZ lines can come out as two blobs: join blobs stacked closely with mostly the same left and right ends.
  let merged = true;
  while (merged) {
    merged = false;
    outer: for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i]!, b = boxes[j]!;
        const overlap = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
        const gap = Math.max(a.y, b.y) - Math.min(a.y + a.height, b.y + b.height);
        if (overlap < 0.7 * Math.max(a.width, b.width) || gap > 1.5 * Math.max(a.height, b.height)) continue;
        const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
        const width = Math.max(a.x + a.width, b.x + b.width) - x, height = Math.max(a.y + a.height, b.y + b.height) - y;
        boxes[i] = { x, y, width, height, fill: (a.fill * a.width * a.height + b.fill * b.width * b.height) / (width * height) };
        boxes.splice(j, 1);
        merged = true;
        break outer;
      }
    }
  }
  // Wider and fuller first: the MRZ is the widest dense block of text on the page.
  return boxes.sort((a, b) => b.width * b.fill - a.width * a.fill).slice(0, 4).map(({ fill: _fill, ...box }) => box);
}

/**
 * Evens out the lighting: each pixel divided by the brightest pixel around it (the paper), so shadows, glare
 * gradients and a dark border do not swallow the contrast between ink and paper. `window` should be about two
 * character heights.
 */
export function flattenLight(gray: Gray, window: number): Uint8ClampedArray {
  const paper = dilate(gray.data, gray.width, gray.height, window, window);
  const out = new Uint8ClampedArray(gray.data.length);
  for (let i = 0; i < out.length; i++) out[i] = (255 * gray.data[i]!) / Math.max(1, paper[i]!);
  return out;
}
