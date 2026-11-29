import { describe, expect, it } from "vitest";
import { activeSlide, barFill, nearestStop, reelPosition, stopFor, streamMode } from "@/lib/reel";

describe("streamMode", () => {
  it("uses hls.js wherever Media Source exists, even when the browser claims native HLS", () => {
    // Desktop Chrome answers "maybe" to HLS, then rejects the playlist.
    expect(streamMode({ mse: true, native: "maybe" })).toBe("hls.js");
    expect(streamMode({ mse: true, native: "" })).toBe("hls.js");
  });

  it("plays the playlist natively only where there is no Media Source", () => {
    expect(streamMode({ mse: false, native: "maybe" })).toBe("native");
    expect(streamMode({ mse: false, native: "probably" })).toBe("native");
  });

  it("falls back to the mp4 when neither can play it", () => {
    expect(streamMode({ mse: false, native: "" })).toBe("mp4");
  });
});

describe("the scroll-driven reel", () => {
  it("maps the pinned scroll onto the slides, first to last", () => {
    expect(reelPosition(0, 5)).toBe(0);
    expect(reelPosition(0.5, 5)).toBe(2);
    expect(reelPosition(1, 5)).toBe(4);
  });

  it("never runs past either end", () => {
    expect(reelPosition(-0.2, 5)).toBe(0);
    expect(reelPosition(1.3, 5)).toBe(4);
  });

  it("shows the slide the scroll is nearest", () => {
    expect(activeSlide(0.4, 5)).toBe(0);
    expect(activeSlide(0.6, 5)).toBe(1);
    expect(activeSlide(4, 5)).toBe(4);
  });

  it("fills each bar as the scroll moves onto its slide", () => {
    // At the first slide only the first bar is full.
    expect([0, 1, 2].map((i) => barFill(0, i))).toEqual([1, 0, 0]);
    // Halfway to the second slide, its bar is half full.
    expect([0, 1, 2].map((i) => barFill(0.5, i))).toEqual([1, 0.5, 0]);
    // At the last slide every bar is full.
    expect([0, 1, 2, 3, 4].map((i) => barFill(4, i))).toEqual([1, 1, 1, 1, 1]);
  });

  it("rests on a slide, never between two", () => {
    expect(nearestStop(0.1, 5)).toBe(0);
    expect(nearestStop(0.2, 5)).toBe(0.25);
    expect(nearestStop(0.9, 5)).toBe(1);
  });

  it("knows where each slide sits in the pinned scroll", () => {
    expect([0, 1, 2, 3, 4].map((i) => stopFor(i, 5))).toEqual([0, 0.25, 0.5, 0.75, 1]);
  });
});
