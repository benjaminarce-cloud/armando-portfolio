import { describe, expect, it } from "vitest";
import { BOARD_CELLS, cycleEvery, FLY_SCALE, PER_TILE, pivot, tileSets, wordZoom } from "@/lib/board";
import { boardImages } from "@/lib/mosaic";

describe("the board", () => {
  it("has room for every picture at once — all 86, with a couple repeated to fill it", () => {
    expect(BOARD_CELLS).toBe(88);
    expect(BOARD_CELLS).toBeGreaterThanOrEqual(boardImages().length);
    expect(BOARD_CELLS - boardImages().length).toBeLessThanOrEqual(4);
  });
});

describe("tileSets", () => {
  const images = 86;
  let seed = 3;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const sets = tileSets(BOARD_CELLS, images, random);

  it("gives every tile its own few pictures to switch between", () => {
    expect(PER_TILE).toBe(3);
    expect(sets).toHaveLength(BOARD_CELLS);
    for (const set of sets) {
      expect(set).toHaveLength(PER_TILE);
      expect(new Set(set).size).toBe(PER_TILE);
      for (const i of set) {
        expect(i).toBeGreaterThanOrEqual(0);
        expect(i).toBeLessThan(images);
      }
    }
  });

  it("puts every picture somewhere on the board", () => {
    expect(new Set(sets.flat()).size).toBe(images);
  });
});

describe("cycleEvery", () => {
  it("switches fast from the start and faster still as the count climbs", () => {
    expect(cycleEvery(0)).toBe(260);
    expect(cycleEvery(100)).toBe(90);
    expect(cycleEvery(60)).toBeLessThan(cycleEvery(10));
  });
});

describe("wordZoom", () => {
  it("starts MANDO small and grows it to full size by 100", () => {
    expect(wordZoom(0)).toBe(0.35);
    expect(wordZoom(100)).toBe(1);
    expect(wordZoom(50)).toBeCloseTo(0.675);
  });

  it("holds at full size until the fly-through takes over", () => {
    expect(wordZoom(130)).toBe(1);
  });
});

describe("the fly-through", () => {
  it("zooms far enough that a stroke of a letter covers the whole screen", () => {
    expect(FLY_SCALE).toBeGreaterThanOrEqual(60);
  });

  it("moves its centre from the middle of the word to the middle of the N as it goes", () => {
    const word = { x: 700, y: 450 };
    const n = { x: 712, y: 440 };
    expect(pivot(0, word, n)).toEqual(word);
    expect(pivot(1, word, n)).toEqual(n);
    expect(pivot(0.5, word, n)).toEqual({ x: 706, y: 445 });
  });
});
