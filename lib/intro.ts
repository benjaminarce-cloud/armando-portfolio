/**
 * The 0–100 opener's arithmetic.
 *
 * The count tracks real loading — the display face and the mosaic of the work
 * behind the opener — so it means something, but it is smoothed so it
 * never jumps or stalls, and bounded so it never makes anyone wait: it cannot
 * finish before FLOOR_MS (there has to be time to see it) and it always
 * finishes by CEILING_MS, loaded or not.
 */

export const FLOOR_MS = 2400;
export const CEILING_MS = 5500;

/** What has loaded: the display face, and the share of the mosaic's stills and films. */
export type IntroSignals = { fonts: boolean; stills: number; films: number };

/**
 * Where the count is heading. The face is a tenth, the mosaic's stills most
 * of the rest, its eight films the remainder. Time alone also pushes it along,
 * reaching 100 at the ceiling, so a slow connection never strands the count.
 */
export function targetProgress(s: IntroSignals, elapsedMs: number): number {
  if (elapsedMs >= CEILING_MS) return 100;
  const loaded = (s.fonts ? 10 : 0) + 60 * s.stills + 30 * s.films;
  const clock = (elapsedMs / CEILING_MS) * 100;
  return Math.min(100, Math.max(loaded, clock));
}

/**
 * The number on screen: eases toward the target, never backwards, never faster
 * than an even pace to the floor, and holds short of 100 until the floor has
 * passed.
 */
export function displayProgress(
  shown: number,
  target: number,
  dtMs: number,
  elapsedMs: number
): number {
  const ceiling = elapsedMs < FLOOR_MS ? 99 : 100;
  // An even pace to the floor is as fast as it goes, so a cached reload still
  // shows the scorpion, the hand-over and the zoom rather than flashing past.
  const pace = (Math.max(0, elapsedMs) / FLOOR_MS) * 100;
  const goal = Math.min(target, ceiling, pace);
  if (goal <= shown) return shown;
  const eased = shown + (goal - shown) * (1 - Math.exp(-dtMs / 180));
  // Within half a point, arrive: an asymptote never shows "100".
  return goal - eased < 0.5 ? goal : eased;
}

type Shape = { opacity: number; scale: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const part = (p: number, from: number, to: number) => Math.min(1, Math.max(0, (p - from) / (to - from)));

/**
 * The two windows onto the work, at a given count. Up to 40 the scorpion is
 * the only window, growing from a little over half size to full; from 40 to 60
 * it swells and fades as MANDO opens behind it; from 60 to 100 MANDO zooms in.
 * At 100 the opener flies on through the letters (Loader does that part).
 */
export function openerShapes(progress: number): { scorpion: Shape; word: Shape } {
  const grow = part(progress, 0, 40);
  const hand = part(progress, 40, 60);
  const zoom = part(progress, 60, 100);
  return {
    scorpion: { opacity: 1 - hand, scale: hand > 0 ? lerp(1, 1.5, hand) : lerp(0.55, 1, grow) },
    word: { opacity: hand, scale: zoom > 0 ? lerp(1, 1.8, zoom) : lerp(0.7, 1, hand) },
  };
}
