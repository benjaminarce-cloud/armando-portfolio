import { describe, expect, it } from "vitest";
import { chapterLayout, journalPlacements, placements, shapeOf, type Shape } from "@/lib/layout";

const span = (col: string) => {
  const [start, n] = col.split("/").map((s) => parseInt(s.replace("span", ""), 10));
  return { start, end: start + n, n };
};

const mixed: Shape[] = ["wide", "tall", "wide", "wide", "tall", "tall", "wide", "tall"];

describe("chapterLayout", () => {
  it("features a client with one or two pieces instead of gridding them", () => {
    expect(chapterLayout(1)).toBe("feature");
    expect(chapterLayout(2)).toBe("feature");
    expect(chapterLayout(3)).toBe("grid");
  });
});

describe("shapeOf", () => {
  it("reads verticals and squares as tall, landscapes as wide", () => {
    expect(shapeOf("9:16")).toBe("tall");
    expect(shapeOf("4:5")).toBe("tall");
    expect(shapeOf("2:3")).toBe("tall");
    expect(shapeOf("1:1")).toBe("tall");
    expect(shapeOf("16:9")).toBe("wide");
    expect(shapeOf("4:3")).toBe("wide");
    expect(shapeOf("3:2")).toBe("wide");
  });
});

describe("placements", () => {
  it("places every piece", () => {
    expect(placements(mixed, 0)).toHaveLength(mixed.length);
  });

  it("keeps every piece inside the twelve columns", () => {
    for (let seed = 0; seed < 12; seed++) {
      for (const p of placements(mixed, seed)) {
        const { start, end } = span(p.col);
        expect(start).toBeGreaterThanOrEqual(1);
        expect(end).toBeLessThanOrEqual(13);
      }
    }
  });

  it("never lets a vertical take more than four columns, or a landscape fewer than five", () => {
    for (let seed = 0; seed < 12; seed++) {
      placements(mixed, seed).forEach((p, i) => {
        const { n } = span(p.col);
        if (mixed[i] === "tall") expect(n).toBeLessThanOrEqual(4);
        else expect(n).toBeGreaterThanOrEqual(5);
      });
    }
  });

  it("starts each chapter without pulling its first piece up into the label", () => {
    for (let seed = 0; seed < 12; seed++) {
      expect(placements(mixed, seed)[0].offset).toBeGreaterThanOrEqual(0);
    }
  });

  it("is the same every time for the same seed", () => {
    expect(placements(mixed, 3)).toEqual(placements(mixed, 3));
  });

  it("gives different chapters different arrangements", () => {
    expect(placements(mixed, 0)[0]).not.toEqual(placements(mixed, 1)[0]);
  });
});

describe("journalPlacements", () => {
  const sizes = ["l", "m", "s", "s", "m", "l", "s", "m", "s", "s", "l", "m"] as const;

  it("places every frame inside the twelve columns", () => {
    for (let seed = 0; seed < 8; seed++) {
      const out = journalPlacements([...sizes], seed);
      expect(out).toHaveLength(sizes.length);
      for (const p of out) {
        const { start, end } = span(p.col);
        expect(start).toBeGreaterThanOrEqual(1);
        expect(end).toBeLessThanOrEqual(13);
      }
    }
  });

  it("sizes a frame by its size: small three columns, medium four or five, large six or seven", () => {
    journalPlacements([...sizes], 0).forEach((p, i) => {
      const { n } = span(p.col);
      if (sizes[i] === "s") expect(n).toBe(3);
      if (sizes[i] === "m") expect([4, 5]).toContain(n);
      if (sizes[i] === "l") expect([6, 7]).toContain(n);
    });
  });

  it("tilts each print by no more than two degrees", () => {
    for (const p of journalPlacements([...sizes], 3)) {
      expect(Math.abs(p.rotate)).toBeLessThanOrEqual(2);
    }
  });

  it("is the same every time for the same seed", () => {
    expect(journalPlacements([...sizes], 5)).toEqual(journalPlacements([...sizes], 5));
  });
});
