import { describe, expect, it } from "vitest";
import { formatClock, initialTheme, THEME_KEY } from "@/lib/minimal";

describe("formatClock", () => {
  it("reads San Diego time the way Supreme reads New York's: date, time, zone", () => {
    // 01:26 UTC on Nov 30 is 5:26pm the evening before in San Diego.
    expect(formatClock(new Date("2026-11-30T01:26:00Z"))).toBe("11/29/2026 05:26pm PST");
  });

  it("says PDT in summer", () => {
    expect(formatClock(new Date("2026-07-04T19:05:00Z"))).toBe("07/04/2026 12:05pm PDT");
  });

  it("pads the morning hours", () => {
    expect(formatClock(new Date("2026-11-29T17:03:00Z"))).toBe("11/29/2026 09:03am PST");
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
