/**
 * The 0–100 opener's arithmetic.
 *
 * The count tracks real loading — the display face and the board of stills
 * behind the opener — so it means something, but it is smoothed so it
 * never jumps or stalls, and bounded so it never makes anyone wait: it cannot
 * finish before FLOOR_MS (there has to be time to see it) and it always
 * finishes by CEILING_MS, loaded or not.
 */

export const FLOOR_MS = 2400;
export const CEILING_MS = 5500;

/** What has loaded: the display face, and the share of the board's stills. */
export type IntroSignals = { fonts: boolean; stills: number };

/**
 * Where the count is heading. The face is a tenth, the board's stills the
 * rest. Time alone also pushes it along,
 * reaching 100 at the ceiling, so a slow connection never strands the count.
 */
export function targetProgress(s: IntroSignals, elapsedMs: number): number {
  if (elapsedMs >= CEILING_MS) return 100;
  const loaded = (s.fonts ? 10 : 0) + 90 * s.stills;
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
