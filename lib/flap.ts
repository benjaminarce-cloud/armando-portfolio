/**
 * The opener's split-flap board, as arithmetic.
 *
 * The board flips a tile to a new picture every so often — slowly at first,
 * faster as the count climbs, so the board itself reads as the loading. MANDO
 * zooms in over the same count, and at the end a wave runs out from the centre
 * of the board, flipping every tile once more.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Milliseconds between flips at a given count: 260 at the start, 70 at the end. */
export const flipEvery = (progress: number): number => Math.round(260 - 190 * clamp01(progress / 100));

/**
 * How large MANDO is drawn at a given count, as a share of its full size. It
 * is laid out at full size and grows into it, so it is never drawn larger
 * than it was rasterised and stays sharp.
 */
export const wordScale = (progress: number): number => 0.76 + 0.24 * clamp01(progress / 100);

/** Seconds before a tile flips in the closing wave: nothing at the centre, `spread` at the corners. */
export function waveDelay(col: number, row: number, cols: number, rows: number, spread: number): number {
  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;
  const far = Math.hypot(cx, cy) || 1;
  return (spread * Math.hypot(col - cx, row - cy)) / far;
}

/** Where a picture of the given width-to-height ratio sits when fitted inside the screen, uncropped. */
export function containRect(width: number, height: number, ratio: number): { x: number; y: number; w: number; h: number } {
  const w = Math.min(width, height * ratio);
  const h = w / ratio;
  return { x: (width - w) / 2, y: (height - h) / 2, w, h };
}

/**
 * The next picture to flip in: a loaded one that is not on the board yet if
 * there is one, so every picture comes round; otherwise any loaded one.
 * -1 when nothing has loaded.
 */
export function pickNext(loaded: number[], showing: Set<number>, random: () => number): number {
  const fresh = loaded.filter((i) => !showing.has(i));
  const pool = fresh.length ? fresh : loaded;
  return pool.length ? pool[Math.floor(random() * pool.length)] : -1;
}
