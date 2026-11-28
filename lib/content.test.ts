import { describe, expect, it } from "vitest";
import { journal } from "@/lib/bts";
import { clips } from "@/lib/clips";
import { PHOTO_MANIFEST } from "@/lib/photo-manifest";
import { article, climb, quotes } from "@/lib/press";

/**
 * Armando's words as The Daily Aztec printed them (Nov. 24, 2026). The site may
 * show any of these and nothing else in his voice. A quote that ends a
 * sentence mid-attribution in the paper ends in a comma there; on the page it
 * may close with a period instead.
 */
const VERBATIM = [
  "Majoring in accounting was always a safety net.",
  "People saw my work and I was given pretty good feedback, and I kept going, day in, day out,",
  "I had many aspirations, but few of them had to do with accounting.",
  "I was definitely scared when I decided to change majors.",
  "I remember when I told my mom I wanted to switch to film, she actually cried a little.",
  "It’s always a climb. There’s a lot of repetition involved,",
  "Being an immigrant adds another layer to it.",
  "I’ve always felt this extra motivation to prove myself and make the most of the opportunities given.",
];

const asPrinted = (text: string) =>
  VERBATIM.some((v) => v === text || v.replace(/,$/, ".") === text);

describe("press", () => {
  it("quotes him only in words the paper printed", () => {
    expect(quotes.length).toBeGreaterThan(0);
    for (const q of quotes) expect(asPrinted(q.text), q.text).toBe(true);
  });

  it("keeps every quote short and in curly apostrophes", () => {
    for (const q of quotes) {
      expect(q.text.length).toBeLessThan(125);
      expect(q.text).not.toContain("'");
    }
  });

  it("names the piece exactly as published", () => {
    expect(article.headline).toBe(
      "SDSU fourth-year student builds a career through his camera before graduating"
    );
    expect(article.byline).toBe("Anasofia Navarro");
    expect(article.date).toBe("2026-11-24");
    expect(article.href).not.toContain("fbclid");
    expect(PHOTO_MANIFEST[article.photo]).toBeDefined();
  });

  it("tells the climb in seven steps, Mexicali to now", () => {
    expect(climb).toHaveLength(7);
    expect(climb[0].when).toBe("Mexicali");
    expect(climb.at(-1)!.when).toBe("Now");
  });
});

describe("journal", () => {
  const items = journal.flatMap((c) => c.items);

  it("only shows stills that were built", () => {
    for (const i of items.filter((i) => i.kind === "photo")) {
      expect(PHOTO_MANIFEST[i.slug], i.slug).toBeDefined();
    }
  });

  it("only shows clips that exist", () => {
    const known = new Set(clips.map((c) => c.slug));
    for (const i of items.filter((i) => i.kind === "video")) {
      expect(known.has(i.slug), i.slug).toBe(true);
    }
  });

  it("shows each frame once", () => {
    const slugs = items.map((i) => i.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("describes every frame for people who can't see it", () => {
    for (const i of items) expect(i.alt.length, i.slug).toBeGreaterThan(8);
  });
});
