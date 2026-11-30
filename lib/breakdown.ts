import { ratioOf } from "@/lib/ratio";

/**
 * How a film page lays out its media: wide pieces take the full measure,
 * verticals pair up on a row. Kept apart from the component so it can be
 * tested without a browser.
 */

type Media = { kind: "video" | "photo"; slug: string };

export type Row<M extends Media = Media> = { tall: boolean; items: M[] };

/** Anything narrower than square pairs up with its neighbours. */
export const isTall = (ratio: string) => ratioOf(ratio) < 1;

/**
 * How many verticals sit on a row.
 *
 * Two, normally — big enough that a frame is still a photograph rather than a
 * thumbnail. But a shoot like the graduation set runs forty-six frames, and at
 * two-up that is twenty-odd screens of scrolling before the page ends. Past
 * twenty pieces the run tightens to three, which halves the depth without
 * dropping anything. Landscape pieces always take the full measure.
 */
export const columnsFor = (count: number) => (count > 20 ? 3 : 2);

const TALL_ROW_CLASS: Record<number, string> = {
  2: "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6",
  3: "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3",
};

/** The centred single column a wide piece sits in. */
const SINGLE = "mx-auto max-w-5xl";

/** Group the run into full-width singles and rows of verticals. */
export function toRows<M extends Media>(media: M[], shapeOf: (m: M) => string, columns: number): Row<M>[] {
  const rows: Row<M>[] = [];
  for (const item of media) {
    const tall = isTall(shapeOf(item));
    const last = rows[rows.length - 1];
    if (tall && last?.tall && last.items.length < columns) last.items.push(item);
    else rows.push({ tall, items: [item] });
  }
  return rows;
}

/**
 * A row of verticals is a grid; anything alone on its row — a wide piece, or
 * a vertical with no partner, which is every film page now that each film is
 * its own — sits centred in the single column, so it opens in the middle.
 */
export const rowClass = (row: Row, columns: number) =>
  row.tall && row.items.length > 1 ? TALL_ROW_CLASS[columns] : SINGLE;
