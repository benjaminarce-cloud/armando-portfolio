/**
 * How a film plays its adaptive stream. hls.js wherever the browser has
 * Media Source — desktop Chrome now answers "maybe" to native HLS and then
 * rejects the playlist, so the answer can't be trusted where hls.js works.
 * Natively only where there is no Media Source (older iPhones), and the mp4
 * where neither can play it.
 */
export function streamMode(caps: { mse: boolean; native: string }): "hls.js" | "native" | "mp4" {
  if (caps.mse) return "hls.js";
  return caps.native ? "native" : "mp4";
}
