/**
 * The 0–100 opener's arithmetic.
 *
 * The count tracks real loading — the display face, the page's images, and the
 * reel on the home page — so it means something, but it is smoothed so it
 * never jumps or stalls, and bounded so it never makes anyone wait: it cannot
 * finish before FLOOR_MS (there has to be time to see it) and it always
 * finishes by CEILING_MS, loaded or not.
 */

export const INTRO_KEY = "mando:intro";
export const FLOOR_MS = 1800;
export const CEILING_MS = 4500;

/** Once per visit: sessionStorage remembers the opener has played. */
export function loaderShouldRun(storage: Pick<Storage, "getItem"> | null): boolean {
  try {
    return !storage?.getItem(INTRO_KEY);
  } catch {
    return true;
  }
}

export type IntroSignals = { fonts: boolean; poster: boolean; video: boolean };

/**
 * Where the count is heading. Fonts and images are a quarter each and the reel
 * is half, since it is the heaviest thing on the first screen. Time alone also
 * pushes it along, reaching 100 at the ceiling, so a slow reel never strands
 * the count halfway.
 */
export function targetProgress(s: IntroSignals, elapsedMs: number): number {
  if (elapsedMs >= CEILING_MS) return 100;
  const loaded = (s.fonts ? 25 : 0) + (s.poster ? 25 : 0) + (s.video ? 50 : 0);
  const clock = (elapsedMs / CEILING_MS) * 100;
  return Math.min(100, Math.max(loaded, clock));
}

/**
 * The number on screen: eases toward the target, never backwards, and holds
 * short of 100 until the floor has passed.
 */
export function displayProgress(
  shown: number,
  target: number,
  dtMs: number,
  elapsedMs: number
): number {
  const ceiling = elapsedMs < FLOOR_MS ? 99 : 100;
  const goal = Math.min(target, ceiling);
  if (goal <= shown) return shown;
  const eased = shown + (goal - shown) * (1 - Math.exp(-dtMs / 180));
  // Within half a point, arrive: an asymptote never shows "100".
  return goal - eased < 0.5 ? goal : eased;
}
