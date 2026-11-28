import { describe, expect, it } from "vitest";
import {
  CEILING_MS,
  displayProgress,
  FLOOR_MS,
  INTRO_KEY,
  loaderShouldRun,
  targetProgress,
} from "@/lib/intro";

const store = (value: string | null) => ({ getItem: () => value });
const none = { fonts: false, poster: false, video: false };
const all = { fonts: true, poster: true, video: true };

describe("loaderShouldRun", () => {
  it("runs on the first load of a visit", () => {
    expect(loaderShouldRun(store(null))).toBe(true);
  });

  it("never runs twice in one visit", () => {
    expect(loaderShouldRun(store("seen"))).toBe(false);
  });

  it("uses the agreed key", () => {
    let asked = "";
    loaderShouldRun({ getItem: (k: string) => ((asked = k), null) });
    expect(asked).toBe(INTRO_KEY);
    expect(INTRO_KEY).toBe("mando:intro");
  });
});

describe("targetProgress", () => {
  it("is complete once everything has loaded", () => {
    expect(targetProgress(all, 0)).toBe(100);
  });

  it("is complete at the ceiling whatever has loaded", () => {
    expect(CEILING_MS).toBe(4500);
    expect(targetProgress(none, CEILING_MS)).toBe(100);
  });

  it("starts at nothing", () => {
    expect(targetProgress(none, 0)).toBe(0);
  });

  it("weighs the reel as half the load", () => {
    expect(targetProgress({ fonts: true, poster: true, video: false }, 0)).toBe(50);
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
    expect(FLOOR_MS).toBe(1800);
    let shown = 0;
    for (let t = 16; t <= 1700; t += 16) shown = displayProgress(shown, 100, 16, t);
    expect(shown).toBeLessThan(100);
  });

  it("reaches 100 soon after the floor when everything has loaded", () => {
    let shown = 0;
    for (let t = 16; t <= 2600; t += 16) shown = displayProgress(shown, 100, 16, t);
    expect(shown).toBe(100);
  });
});
