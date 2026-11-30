import { describe, expect, it } from "vitest";
import { containRect, flipEvery, pickNext, waveDelay, wordScale } from "@/lib/flap";

describe("flipEvery", () => {
  it("flips slowly at first and faster as the count climbs", () => {
    expect(flipEvery(0)).toBe(260);
    expect(flipEvery(100)).toBe(70);
    expect(flipEvery(50)).toBeLessThan(flipEvery(20));
  });
});

describe("wordScale", () => {
  it("zooms MANDO in slowly and steadily, to its full size at 100", () => {
    expect(wordScale(0)).toBe(0.76);
    expect(wordScale(100)).toBe(1);
    expect(wordScale(50)).toBeCloseTo(0.88);
  });

  it("never draws MANDO larger than its full size, so it stays sharp", () => {
    expect(wordScale(140)).toBe(1);
  });
});

describe("waveDelay", () => {
  it("starts at the centre of the board and reaches the corners last", () => {
    const centre = waveDelay(6, 3, 12, 7, 0.8);
    const corner = waveDelay(0, 0, 12, 7, 0.8);
    expect(centre).toBeLessThan(0.1);
    expect(corner).toBeCloseTo(0.8, 1);
    expect(waveDelay(3, 3, 12, 7, 0.8)).toBeGreaterThan(centre);
  });
});

describe("containRect", () => {
  it("fits a picture inside the screen without cropping, centred", () => {
    expect(containRect(1440, 900, 4 / 3)).toEqual({ x: 120, y: 0, w: 1200, h: 900 });
    expect(containRect(390, 844, 16 / 9)).toEqual({ x: 0, y: 312.3125, w: 390, h: 219.375 });
  });
});

describe("pickNext", () => {
  it("prefers a loaded picture that is not already on the board", () => {
    const next = pickNext([0, 1, 2, 3], new Set([0, 1, 3]), () => 0.99);
    expect(next).toBe(2);
  });

  it("falls back to any loaded picture when every one is showing", () => {
    expect(pickNext([0, 1], new Set([0, 1]), () => 0)).toBe(0);
  });

  it("has nothing to give before anything has loaded", () => {
    expect(pickNext([], new Set(), () => 0)).toBe(-1);
  });
});
