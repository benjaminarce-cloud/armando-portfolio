/**
 * The home reel's timing: a slide plays its clip to the end, or for twelve
 * seconds if the clip is longer — long enough to see a piece, short enough
 * that all five come round. A clip that never reports a length (a failed load)
 * still moves on at the cap rather than holding the reel.
 */

export const MAX_SLIDE_SECONDS = 12;

export const slideLength = (duration: number): number =>
  Number.isFinite(duration) && duration > 0 ? Math.min(duration, MAX_SLIDE_SECONDS) : MAX_SLIDE_SECONDS;

/** The next slide in a direction, wrapping at both ends. */
export const step = (index: number, count: number, dir: 1 | -1): number =>
  (index + dir + count) % count;
