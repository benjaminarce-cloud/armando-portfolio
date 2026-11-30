import { journal } from "@/lib/bts";
import { clipBySlug } from "@/lib/clips";
import { thumbUrl } from "@/lib/media";
import { projects, type Project } from "@/lib/projects";

/**
 * The opener's board: every project and every BTS frame, as small square
 * stills — no video, so it costs little on every load. The board flips them
 * in and around like a split-flap display while the page loads.
 */

export type BoardImage = { key: string; src: string };

const stillOfClip = (slug: string) => {
  const clip = clipBySlug(slug);
  return thumbUrl(clip.posterId, clip.crop);
};

function coverOf(p: Project): string {
  const cover = p.media.find((m) => m.slug === p.cover);
  return cover?.kind === "video" ? stillOfClip(cover.slug) : thumbUrl(`mando/${p.cover}`);
}

export function boardImages(): BoardImage[] {
  const work = projects
    .filter((p) => p.slug !== "reel")
    .map((p) => ({ key: `work:${p.slug}`, src: coverOf(p) }));
  const bts = journal
    .flatMap((c) => c.items)
    .map((i) => ({
      key: `bts:${i.slug}`,
      src: i.kind === "video" ? stillOfClip(i.slug) : thumbUrl(`mando/${i.slug}`),
    }));
  const seen = new Set<string>();
  return [...work, ...bts].filter((i) => (seen.has(i.src) ? false : (seen.add(i.src), true)));
}
