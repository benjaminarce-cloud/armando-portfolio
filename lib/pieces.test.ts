import { describe, expect, it } from "vitest";
import { pieceBySlug, pieces, piecesIn, photos, SECTIONS } from "@/lib/pieces";
import { projects } from "@/lib/projects";

describe("every film is its own piece", () => {
  const all = pieces();

  it("holds each film of every project exactly once, and nothing else", () => {
    const films = projects
      .filter((p) => p.slug !== "reel")
      .flatMap((p) => p.media.filter((m) => m.kind === "video").map((m) => m.slug));
    expect(all.map((p) => p.clip).sort()).toEqual([...films].sort());
  });

  it("gives every piece its own address", () => {
    expect(new Set(all.map((p) => p.slug)).size).toBe(all.length);
  });

  it("keeps a project's address for its main film", () => {
    expect(pieceBySlug("maryland")?.clip).toBe("maryland-recap");
    expect(pieceBySlug("aztec-season")?.clip).toBe("season-trailer-2526");
  });

  it("gives March Madness a tile of its own", () => {
    expect(pieceBySlug("march-madness")).toMatchObject({ title: "March Madness", client: "sdsu-basketball" });
  });
});

describe("Armando's names", () => {
  const titleOf = (slug: string) => pieceBySlug(slug)?.title;

  it("renames the main films the way he listed them", () => {
    expect(titleOf("maryland")).toBe("Maryland Recap");
    expect(titleOf("players-era")).toBe("Players Era Teaser");
    expect(titleOf("cash-app")).toBe("Cash App Activation Recap");
    expect(titleOf("usc")).toBe("USC Slow Mo Highlights");
    expect(titleOf("gladden")).toBe("Colorado Pregame");
    expect(titleOf("kendra-scott")).toBe("Kendra Scott Campaign Spot");
    expect(titleOf("game-one")).toBe("Fullerton");
    expect(titleOf("volleyball")).toBe("Volleyball Media Day");
    expect(titleOf("cam-ward")).toBe("Cam Ward Camp");
    expect(titleOf("blackout")).toBe("Blackout Promo");
    expect(titleOf("aztec-season")).toBe("Intro Video 2025");
    expect(titleOf("suit-state")).toBe("Suits");
  });

  it("swaps the soccer title and its line, as he asked", () => {
    expect(pieceBySlug("soccer")).toMatchObject({ title: "Aztec Women's Soccer Media Day", subject: "Soccer" });
  });

  it("drops the Bill Walton Classic", () => {
    expect(pieceBySlug("bill-walton-classic")).toBeUndefined();
    expect(projects.some((p) => p.slug === "bill-walton-classic")).toBe(false);
  });
});

describe("sections", () => {
  it("open on SDSU Basketball and run in the agreed order", () => {
    expect(SECTIONS).toEqual(["sdsu-basketball", "cash-app", "ncaa", "nfl", "kendra-scott", "sdsu-athletics", "also"]);
  });

  it("put Beyond the Jersey and March Madness at the top of SDSU Basketball", () => {
    expect(piecesIn("sdsu-basketball").slice(0, 2).map((p) => p.slug)).toEqual(["miles-byrd", "march-madness"]);
  });

  it("put Color Grades at the top of Also", () => {
    expect(piecesIn("also")[0].slug).toBe("color-grades");
  });

  it("leave no section empty", () => {
    for (const s of SECTIONS) expect(piecesIn(s).length, s).toBeGreaterThan(0);
  });
});

describe("the photo section", () => {
  it("holds every photograph from the work, once", () => {
    const stills = projects.flatMap((p) => p.media.filter((m) => m.kind === "photo").map((m) => m.slug));
    expect(photos().map((p) => p.slug).sort()).toEqual([...new Set(stills)].sort());
  });
});
