import { describe, expect, it } from "vitest";
import { clipBySlug } from "@/lib/clips";
import { featured } from "@/lib/featured";
import { MOSAIC_FILMS, mosaicTiles } from "@/lib/mosaic";
import { projects } from "@/lib/projects";

describe("the opener's mosaic", () => {
  const tiles = mosaicTiles();
  const work = projects.filter((p) => p.slug !== "reel");

  it("holds every project once", () => {
    expect(tiles).toHaveLength(work.length);
    expect(new Set(tiles.map((t) => t.project))).toEqual(new Set(work.map((p) => p.slug)));
  });

  it("plays a handful of films, not every one", () => {
    expect(MOSAIC_FILMS).toBe(8);
    expect(tiles.filter((t) => t.film)).toHaveLength(MOSAIC_FILMS);
  });

  it("plays each of the Top 5", () => {
    const films = tiles.map((t) => t.film ?? "");
    for (const f of featured) {
      const id = clipBySlug(f.clip).filmId;
      expect(films.some((u) => u.includes(`/mando/${id}.mp4`) || u.endsWith(`/${id}.mp4`))).toBe(true);
    }
  });

  it("keeps every still and film small, since the opener plays on every load", () => {
    for (const t of tiles) {
      expect(t.still).toContain("w_400");
      if (t.film) expect(t.film).toContain("w_360");
    }
  });

  it("scatters the playing films rather than bunching them at the start", () => {
    const at = tiles.flatMap((t, i) => (t.film ? [i] : []));
    expect(at[at.length - 1] - at[0]).toBeGreaterThan(tiles.length / 2);
  });
});
