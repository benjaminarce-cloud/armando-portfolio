/**
 * A frame's shape, as "width:height".
 *
 * Shapes used to be a handful of fixed classes, and anything in between was
 * rounded to the nearest and cropped to fill it — a 3:4 phone photo lost 6% of
 * its frame to a 4:5 box. Now every clip and still carries its own exact
 * shape, and every box on the site is drawn at it, so nothing is cropped.
 */

export type Shape = string;

export const ratioOf = (r: Shape): number => {
  const [w, h] = r.split(":").map(Number);
  return w > 0 && h > 0 ? w / h : 1;
};

/** For CSS: `aspect-ratio: 16 / 9`. */
export const aspect = (r: Shape): string => r.replace(":", " / ");

/** Reduce a pixel size to its smallest whole ratio: 1440×1080 → "4:3". */
export const reduce = (w: number, h: number): Shape => {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(w, h) || 1;
  return `${w / g}:${h / g}`;
};
