/**
 * The opener's board, as arithmetic.
 *
 * The board is eleven by eight tiles on a desktop, eight by eleven on a
 * phone. Each tile cuts between three pictures of its own, very fast and
 * faster as the count climbs, so the board itself reads as the loading; every
 * one of the 86 pictures is in some tile's set.
 *
 * MANDO starts small in the middle and grows to its full size by 100; then it
 * flies on through the screen, centred on the middle of the N, until one of
 * its strokes covers everything and only the tiles are left.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const BOARD_CELLS = 88;

/** How far MANDO is zoomed at the end of the fly-through: enough for one stroke to cover the screen. */
export const FLY_SCALE = 80;

/** How many pictures each tile switches between. */
export const PER_TILE = 3;

/**
 * Milliseconds a tile holds a picture before cutting to its next one, on
 * average: 260 at the start, 90 at the end. Each tile is also nudged off the
 * beat so the board never switches in step.
 */
export const cycleEvery = (progress: number): number => Math.round(lerp(260, 90, clamp01(progress / 100)));

/**
 * Which pictures each tile switches between: three different ones apiece,
 * drawn from a shuffle of all of them so every picture is somewhere on the
 * board and neighbours rarely share one.
 */
export function tileSets(cells: number, images: number, random: () => number): number[][] {
  const order = Array.from({ length: images }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const step = Math.floor(images / PER_TILE);
  return Array.from({ length: cells }, (_, cell) =>
    Array.from({ length: PER_TILE }, (_, k) => order[(cell + k * step) % images])
  );
}

/** MANDO's size while loading, as a share of its full size: small at 0, full at 100. */
export const wordZoom = (progress: number): number => lerp(0.35, 1, clamp01(progress / 100));

type Point = { x: number; y: number };

/** The centre of the fly-through at a point `t` of the way through it: from the word's middle to the N's. */
export const pivot = (t: number, word: Point, n: Point): Point => ({
  x: lerp(word.x, n.x, clamp01(t)),
  y: lerp(word.y, n.y, clamp01(t)),
});
