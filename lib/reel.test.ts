import { describe, expect, it } from "vitest";
import { MAX_SLIDE_SECONDS, slideLength, step, streamMode } from "@/lib/reel";

describe("slideLength", () => {
  it("plays a short clip to its end", () => {
    expect(slideLength(8.4)).toBe(8.4);
  });

  it("cuts a long clip at the cap", () => {
    expect(MAX_SLIDE_SECONDS).toBe(12);
    expect(slideLength(95)).toBe(12);
  });

  it("falls back to the cap when the clip never reports a length", () => {
    expect(slideLength(NaN)).toBe(12);
    expect(slideLength(0)).toBe(12);
    expect(slideLength(Infinity)).toBe(12);
  });
});

describe("step", () => {
  it("moves forward and wraps from the last slide to the first", () => {
    expect(step(0, 5, 1)).toBe(1);
    expect(step(4, 5, 1)).toBe(0);
  });

  it("moves back and wraps from the first slide to the last", () => {
    expect(step(0, 5, -1)).toBe(4);
  });
});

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
