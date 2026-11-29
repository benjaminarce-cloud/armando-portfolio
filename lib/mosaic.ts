import { clipBySlug } from "@/lib/clips";
import { featured } from "@/lib/featured";
import { imageUrl, mosaicFilmUrl } from "@/lib/media";
import { photoSources, projects, type Project } from "@/lib/projects";

/**
 * The opener's mosaic: every project at once, seen through the scorpion and
 * then the letters of MANDO while the page loads.
 *
 * Every project is a tile, drawn as a small still that appears the moment it
 * loads. Eight of them play — the Top 5 and the next three films — at a small
 * size: the opener plays on every load, so it can't pull forty-seven films
 * each time. The tiles are scattered rather than listed in order, so the
 * playing ones land across the whole wall.
 */

export const MOSAIC_FILMS = 8;

export type MosaicTile = { project: string; still: string; film?: string };

const STILL_WIDTH = 400;

function stillFor(p: Project): string {
  const cover = p.media.find((m) => m.slug === p.cover);
  if (cover?.kind === "video") {
    const clip = clipBySlug(cover.slug);
    return imageUrl(clip.posterId, STILL_WIDTH, clip.crop);
  }
  return photoSources(p.cover, STILL_WIDTH).src;
}

function filmFor(p: Project): string | undefined {
  const pick = featured.find((f) => f.project === p.slug);
  const slug = pick?.clip ?? (p.media.find((m) => m.slug === p.cover)?.kind === "video" ? p.cover : undefined);
  if (!slug) return undefined;
  const clip = clipBySlug(slug);
  return mosaicFilmUrl(clip.filmId, clip.crop);
}

export function mosaicTiles(): MosaicTile[] {
  const work = projects.filter((p) => p.slug !== "reel");

  // The Top 5 always play; the rest of the eight are the next films in order.
  const playing = new Set(featured.map((f) => f.project));
  for (const p of work) {
    if (playing.size >= MOSAIC_FILMS) break;
    if (p.kind === "video" && filmFor(p)) playing.add(p.slug);
  }

  // Scatter: walk the list with a stride that shares no factor with its
  // length, so every project lands once and neighbours end up apart.
  const n = work.length;
  let stride = 7;
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  while (gcd(stride, n) !== 1) stride += 2;
  const order = Array.from({ length: n }, (_, k) => work[(k * stride) % n]);

  return order.map((p) => ({
    project: p.slug,
    still: stillFor(p),
    film: playing.has(p.slug) ? filmFor(p) : undefined,
  }));
}
