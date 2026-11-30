import { describe, expect, it } from "vitest";
import { streamMode } from "@/lib/reel";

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

