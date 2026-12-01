import { describe, expect, it } from "vitest";
import { formatClock, initialTheme, THEME_KEY } from "@/lib/minimal";

describe("formatClock", () => {
  const LA = "America/Los_Angeles";

  it("reads a zone's time the way Supreme does: date, time, zone", () => {
    // 01:26 UTC on Nov 30 is 5:26pm the evening before in San Diego.
    expect(formatClock(new Date("2026-11-30T01:26:00Z"), LA)).toBe("11/29/2026 05:26pm PST");
  });

  it("says PDT in summer", () => {
    expect(formatClock(new Date("2026-07-04T19:05:00Z"), LA)).toBe("07/04/2026 12:05pm PDT");
  });

  it("pads the morning hours", () => {
    expect(formatClock(new Date("2026-11-29T17:03:00Z"), LA)).toBe("11/29/2026 09:03am PST");
  });

  it("shows a visitor in New York their own time", () => {
    expect(formatClock(new Date("2026-11-30T01:26:00Z"), "America/New_York")).toBe("11/29/2026 08:26pm EST");
  });

  it("uses the visitor's own zone when none is given", () => {
    // Pretend the visitor is in New York (this machine is in San Diego, so a
    // clock pinned to San Diego would still pass without this).
    const before = process.env.TZ;
    process.env.TZ = "America/New_York";
    try {
      expect(formatClock(new Date("2026-11-30T01:26:00Z"))).toBe("11/29/2026 08:26pm EST");
    } finally {
      if (before === undefined) delete process.env.TZ;
      else process.env.TZ = before;
    }
  });
});

describe("initialTheme", () => {
  it("keeps the visitor's own choice", () => {
    expect(initialTheme("light", true)).toBe("light");
    expect(initialTheme("dark", false)).toBe("dark");
  });

  it("follows the system the first time", () => {
    expect(initialTheme(null, true)).toBe("dark");
    expect(initialTheme(null, false)).toBe("light");
  });

  it("ignores anything it doesn't recognise", () => {
    expect(initialTheme("sepia", true)).toBe("dark");
  });

  it("remembers under its own key", () => {
    expect(THEME_KEY).toBe("mando:theme");
  });
});
