/**
 * Pure helpers of the phone page (`components/LiveCaptcha.tsx`), kept apart so they are tested in Node and so
 * the client bundle does not pull in the hub.
 */

/**
 * Maps a tap on the shown picture to the page position in the filing browser (page CSS pixels). `rect` is the
 * picture's `getBoundingClientRect()`, i.e. its DISPLAYED size, not the JPEG's natural size: a 1280px frame
 * shown 390px wide on a phone maps by the ratio of the two. `clientX/Y` and the rect are both in layout-viewport
 * pixels, so a pinch zoom (which moves the visual viewport only) changes neither ratio. Null when the picture
 * has no size or the tap is outside it.
 */
export function tapToPage(
  client: { clientX: number; clientY: number },
  rect: { left: number; top: number; width: number; height: number },
  frame: { width: number; height: number },
): { x: number; y: number } | null {
  if (!(rect.width > 0) || !(rect.height > 0) || !(frame.width > 0) || !(frame.height > 0)) return null;
  const fx = (client.clientX - rect.left) / rect.width;
  const fy = (client.clientY - rect.top) / rect.height;
  if (!Number.isFinite(fx) || !Number.isFinite(fy) || fx < 0 || fy < 0 || fx > 1 || fy > 1) return null;
  return { x: Math.round(fx * frame.width * 10) / 10, y: Math.round(fy * frame.height * 10) / 10 };
}

/** JSON.parse that never throws (a cut or bad event is skipped, not fatal). */
export function parseEvent<T>(data: unknown): T | null {
  if (typeof data !== 'string') return null;
  try {
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
}

/** A `frame` event of the stream, checked: { seq, width, height } in positive numbers. */
export function parseFrameEvent(data: unknown): { seq: number; width: number; height: number } | null {
  const f = parseEvent<Record<string, unknown>>(data);
  if (!f || typeof f !== 'object') return null;
  const { seq, width, height } = f;
  const pos = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
  return pos(seq) && pos(width) && pos(height) ? { seq, width, height } : null;
}
