import { describe, expect, it } from "vitest";
import { OF_HIM, pieceBySlug, pieces, piecesIn, photos, SECTIONS } from "@/lib/pieces";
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

  it("shows the jazz film once: the personal dumps are one tile, his jazz cut", () => {
    const personal = pieces().filter((p) => p.project === "dumps");
    expect(personal.map((p) => p.clip)).toEqual(["jazz-dump"]);
    expect(pieceBySlug("dumps")).toMatchObject({ title: "Jazz", client: "also" });
    expect(pieceBySlug("jazz-dump")).toBeUndefined();
  });

  it("drops the Bill Walton Classic", () => {
    expect(pieceBySlug("bill-walton-classic")).toBeUndefined();
    expect(projects.some((p) => p.slug === "bill-walton-classic")).toBe(false);
  });
});

describe("sections", () => {
  it("open on SDSU Basketball and run in the agreed order", () => {
    expect(SECTIONS).toEqual(["sdsu-basketball", "redken", "cash-app", "ncaa", "fifa", "nfl", "kendra-scott", "sdsu-athletics", "also"]);
  });

  it("give Redken a section of its own, second, holding the five All Soft films", () => {
    expect(SECTIONS[1]).toBe("redken");
    expect(piecesIn("redken").map((p) => p.slug)).toEqual([
      "redken",
      "redken-looks",
      "redken-betsy",
      "redken-black-and-white",
      "redken-workflow",
    ]);
    expect(piecesIn("also").some((p) => p.client === "redken")).toBe(false);
  });

  it("give the World Cup Final a FIFA section of its own", () => {
    expect(piecesIn("fifa").map((p) => p.slug)).toEqual(["world-cup-final"]);
    expect(piecesIn("also").some((p) => p.slug === "world-cup-final")).toBe(false);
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
  it("holds every photograph from the work, once, except the ones of him", () => {
    const stills = projects.flatMap((p) => p.media.filter((m) => m.kind === "photo").map((m) => m.slug));
    const expected = [...new Set(stills)].filter((s) => !OF_HIM.has(s));
    expect(photos().map((p) => p.slug).sort()).toEqual(expected.sort());
  });

  it("leaves out the photos of Armando himself (the NASCAR cam-op frames)", () => {
    expect([...OF_HIM].sort()).toEqual(["nascar-000000010025-5", "nascar-img-6877-5", "nascar-img-6878", "nascar-img-7072-9"]);
    const shown = new Set(photos().map((p) => p.slug));
    for (const s of OF_HIM) expect(shown.has(s), s).toBe(false);
  });
});
