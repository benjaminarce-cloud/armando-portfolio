import { describe, expect, it } from "vitest";
import { journal } from "@/lib/bts";
import { boardImages } from "@/lib/mosaic";
import { projects } from "@/lib/projects";

describe("the opener's board", () => {
  const images = boardImages();
  const work = projects.filter((p) => p.slug !== "reel");
  const bts = journal.flatMap((c) => c.items);

  it("holds every project and every BTS frame — around 86 stills", () => {
    expect(images).toHaveLength(work.length + bts.length);
    expect(images.length).toBeGreaterThanOrEqual(80);
  });

  it("never shows the same picture twice", () => {
    expect(new Set(images.map((i) => i.src)).size).toBe(images.length);
  });

  it("uses small square thumbnails cropped around the subject, since it loads on every visit", () => {
    for (const i of images) expect(i.src).toMatch(/c_fill,g_auto,w_320,h_320/);
  });

  it("plays no video", () => {
    for (const i of images) expect(i.src).not.toMatch(/\/video\//);
  });
});
