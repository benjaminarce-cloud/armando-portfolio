/**
 * Where a client's pieces sit on the twelve-column grid.
 *
 * Armando: "Not everything needs to be perfectly aligned or symmetrical." The
 * placements here come off the Claude Design board for Work — pieces starting
 * on odd columns, alternating sides, pulled up or pushed down against each
 * other — but they are generated rather than hand-set, so a new drop lays
 * itself out. A vertical never takes more than four columns, or a 9:16 clip
 * would run two screens tall; a landscape never fewer than five, or it reads
 * as a thumbnail.
 *
 * Each chapter gets its own seed, so no two clients are arranged alike, and
 * the same seed always gives the same page.
 */

export type Shape = "wide" | "tall";
export type Placement = { col: string; offset: number };

export const shapeOf = (ratio: string): Shape => {
  const [w, h] = ratio.split(":").map(Number);
  return w / h > 1.1 ? "wide" : "tall";
};

/** A client with one or two pieces gets a feature, not a sparse grid. */
export const chapterLayout = (count: number): "feature" | "grid" =>
  count <= 2 ? "feature" : "grid";

// [start, span] per side. Left starts near the edge, right ends near it.
const WIDE_LEFT: [number, number][] = [[1, 7], [2, 6], [1, 8], [3, 5], [2, 7]];
const WIDE_RIGHT: [number, number][] = [[6, 7], [5, 8], [7, 6], [8, 5], [6, 6]];
const TALL_LEFT: [number, number][] = [[1, 3], [2, 4], [3, 3], [1, 4]];
const TALL_RIGHT: [number, number][] = [[10, 3], [9, 4], [9, 3], [8, 4]];

// Vertical push and pull, in px, from the Work board's own offsets.
const OFFSETS = [0, 140, -90, 60, -60, 170, 90, -120, 40];

const pick = <T>(list: T[], i: number) => list[((i % list.length) + list.length) % list.length];

export function placements(shapes: Shape[], seed: number): Placement[] {
  return shapes.map((shape, i) => {
    // Alternate sides, starting on whichever the seed says.
    const left = (i + seed) % 2 === 0;
    const table =
      shape === "wide" ? (left ? WIDE_LEFT : WIDE_RIGHT) : left ? TALL_LEFT : TALL_RIGHT;
    const [start, span] = pick(table, i * 3 + seed);
    const offset = i === 0 ? 0 : pick(OFFSETS, i + seed * 2);
    return { col: `${start} / span ${span}`, offset };
  });
}
