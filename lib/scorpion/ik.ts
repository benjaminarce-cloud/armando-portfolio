export type V = { x: number; y: number };

/**
 * Two-bone inverse kinematics: where the knee goes so a leg of upper length `a`
 * and lower length `b`, rooted at `hip`, puts its foot on `target`.
 *
 * Law of cosines for the angle at the hip; `bend` picks which side of the
 * hip→foot line the knee falls on (a scorpion's knees point outward, so the
 * left and right legs pass opposite signs). A target out of reach straightens
 * the leg along the line toward it; one too close folds it to the shortest it
 * can be.
 */
export function solveTwoBone(hip: V, target: V, a: number, b: number, bend: 1 | -1): { knee: V; foot: V } {
  const dx = target.x - hip.x;
  const dy = target.y - hip.y;
  const raw = Math.hypot(dx, dy) || 1e-6;
  const d = Math.min(Math.max(raw, Math.abs(a - b) + 1e-6), a + b);
  const ux = dx / raw;
  const uy = dy / raw;
  const foot = { x: hip.x + ux * d, y: hip.y + uy * d };

  const cosHip = Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d)));
  const angle = Math.atan2(uy, ux) + bend * Math.acos(cosHip);
  const knee = { x: hip.x + Math.cos(angle) * a, y: hip.y + Math.sin(angle) * a };

  return { knee, foot };
}
