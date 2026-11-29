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

/**
 * How the reel plays a film's adaptive stream. hls.js wherever the browser has
 * Media Source — desktop Chrome now answers "maybe" to native HLS and then
 * rejects the playlist, so the answer can't be trusted where hls.js works.
 * Natively only where there is no Media Source (older iPhones), and the mp4
 * where neither can play it.
 */
export function streamMode(caps: { mse: boolean; native: string }): "hls.js" | "native" | "mp4" {
  if (caps.mse) return "hls.js";
  return caps.native ? "native" : "mp4";
}
