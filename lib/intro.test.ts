import { describe, expect, it } from "vitest";
import {
  CEILING_MS,
  displayProgress,
  FLOOR_MS,
  targetProgress,
} from "@/lib/intro";

const none = { fonts: false, stills: 0 };
const all = { fonts: true, stills: 1 };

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

  it("counts the board's stills as nearly all of the load", () => {
    expect(targetProgress({ fonts: true, stills: 0 }, 0)).toBe(10);
    expect(targetProgress({ fonts: false, stills: 1 }, 0)).toBe(90);
    expect(targetProgress({ fonts: true, stills: 0.5 }, 0)).toBe(55);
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

