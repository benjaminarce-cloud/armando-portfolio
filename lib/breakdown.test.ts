import { describe, expect, it } from "vitest";
import { rowClass, toRows } from "@/lib/breakdown";

const shapes: Record<string, string> = { tall: "9:16", tall2: "4:5", wide: "16:9" };
const media = (...slugs: string[]) => slugs.map((slug) => ({ kind: "video" as const, slug }));
const shapeOf = (m: { slug: string }) => shapes[m.slug];

describe("laying out a film page", () => {
  it("centres a lone vertical film on its own, like a wide one", () => {
    const [row] = toRows(media("tall"), shapeOf, 2);
    expect(row).toMatchObject({ tall: true, items: [{ slug: "tall" }] });
    expect(rowClass(row, 2)).toBe(rowClass(toRows(media("wide"), shapeOf, 2)[0], 2));
    expect(rowClass(row, 2)).toContain("mx-auto");
  });

  it("still pairs verticals that share a row", () => {
    const [row] = toRows(media("tall", "tall2"), shapeOf, 2);
    expect(row.items).toHaveLength(2);
    expect(rowClass(row, 2)).toContain("grid-cols-2");
  });
});
