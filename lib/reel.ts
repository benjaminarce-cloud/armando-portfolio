/**
 * The home reel's arithmetic.
 *
 * The Top 5 hold the screen while the page scrolls: scrolling moves from one
 * film to the next instead of moving the page, and after the last one the
 * page carries on to the clients. The pinned stretch is measured as a
 * progress from 0 to 1, and the films sit at even stops along it — the first
 * at 0, the last at 1 — so `position` runs from 0 to count − 1 and its
 * fractional part is how far the scroll is between two films.
 */

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Where the scroll is along the reel, in slides (0 to count − 1). */
export const reelPosition = (progress: number, count: number): number =>
  clamp(progress, 0, 1) * (count - 1);

/** The film on screen: whichever stop the scroll is nearest. */
export const activeSlide = (position: number, count: number): number =>
  clamp(Math.round(position), 0, count - 1);

/**
 * How full bar `i` is. A bar fills as the scroll moves onto its film, so the
 * bars read as how far through the five the visitor is.
 */
export const barFill = (position: number, i: number): number => clamp(position - i + 1, 0, 1);

/** The progress of the stop nearest `progress`: the reel rests on a film, never between two. */
export const nearestStop = (progress: number, count: number): number =>
  Math.round(clamp(progress, 0, 1) * (count - 1)) / (count - 1);

/** The progress at which film `i` is on screen. */
export const stopFor = (i: number, count: number): number => i / (count - 1);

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
