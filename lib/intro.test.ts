import { describe, expect, it } from "vitest";
import {
  CEILING_MS,
  displayProgress,
  FLOOR_MS,
  openerShapes,
  targetProgress,
} from "@/lib/intro";

const none = { fonts: false, stills: 0, films: 0 };
const all = { fonts: true, stills: 1, films: 1 };

describe("targetProgress", () => {
  it("is complete once everything has loaded", () => {
    expect(targetProgress(all, 0)).toBe(100);
  });

  it("is complete at the ceiling whatever has loaded", () => {
    expect(CEILING_MS).toBe(5500);
    expect(targetProgress(none, CEILING_MS)).toBe(100);
  });

  it("starts at nothing", () => {
    expect(targetProgress(none, 0)).toBe(0);
  });

  it("counts the mosaic's stills as most of the load and its films as the rest", () => {
    expect(targetProgress({ fonts: true, stills: 0, films: 0 }, 0)).toBe(10);
    expect(targetProgress({ fonts: true, stills: 1, films: 0 }, 0)).toBe(70);
    expect(targetProgress({ fonts: true, stills: 0.5, films: 0.5 }, 0)).toBe(55);
  });
});

describe("displayProgress", () => {
  it("never counts backwards", () => {
    let shown = 0;
    let elapsed = 0;
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 400; i++) {
      elapsed += 16;
      const next = displayProgress(shown, rand() * 100, 16, elapsed);
      expect(next).toBeGreaterThanOrEqual(shown);
      shown = next;
    }
  });

  it("does not reach 100 before the floor, however fast the load", () => {
    expect(FLOOR_MS).toBe(2400);
    let shown = 0;
    for (let t = 16; t <= 2300; t += 16) shown = displayProgress(shown, 100, 16, t);
    expect(shown).toBeLessThan(100);
  });

  it("climbs no faster than an even pace to the floor, so every stage of the opener is seen", () => {
    // Everything loaded at once (a cached reload): at a quarter of the floor
    // the count is still no further than a quarter of the way.
    let shown = 0;
    for (let t = 16; t <= FLOOR_MS / 4; t += 16) shown = displayProgress(shown, 100, 16, t);
    expect(shown).toBeLessThanOrEqual(25);
    expect(shown).toBeGreaterThan(15);
  });

  it("reaches 100 soon after the floor when everything has loaded", () => {
    let shown = 0;
    for (let t = 16; t <= 3200; t += 16) shown = displayProgress(shown, 100, 16, t);
    expect(shown).toBe(100);
  });
});

describe("openerShapes", () => {
  it("opens on the scorpion alone, small", () => {
    expect(openerShapes(0)).toEqual({ scorpion: { opacity: 1, scale: 0.55 }, word: { opacity: 0, scale: 0.7 } });
  });

  it("grows the scorpion to full size by 40", () => {
    expect(openerShapes(40)).toEqual({ scorpion: { opacity: 1, scale: 1 }, word: { opacity: 0, scale: 0.7 } });
  });

  it("hands over from the scorpion to MANDO between 40 and 60", () => {
    const mid = openerShapes(50);
    expect(mid.scorpion.opacity).toBeCloseTo(0.5);
    expect(mid.word.opacity).toBeCloseTo(0.5);
    expect(openerShapes(60)).toEqual({ scorpion: { opacity: 0, scale: 1.5 }, word: { opacity: 1, scale: 1 } });
  });

  it("zooms MANDO in through to 100", () => {
    expect(openerShapes(80).word.scale).toBeCloseTo(1.4);
    expect(openerShapes(100)).toEqual({ scorpion: { opacity: 0, scale: 1.5 }, word: { opacity: 1, scale: 1.8 } });
  });
});
