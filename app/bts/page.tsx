import Journal, { type JournalSection } from "@/components/bts/Journal";
import SplitLabel from "@/components/work/SplitLabel";
import { journal } from "@/lib/bts";
import { clipBySlug, clipSources } from "@/lib/clips";
import { photoSources } from "@/lib/projects";

export const metadata = { title: "BTS — Mando" };

/**
 * Behind the scenes: him at work, as a journal of prints.
 *
 * Sources are resolved here on the server so the journal itself only places
 * and moves things. A still is drawn at a tile's size and opened at full size;
 * a clip loops in place and opens as the film.
 */
export default function BtsPage() {
  const sections: JournalSection[] = journal.map((chapter) => ({
    id: chapter.id,
    title: chapter.title,
    frames: chapter.items.map((item) => {
      if (item.kind === "video") {
        const clip = clipBySlug(item.slug);
        const { poster, preview, src } = clipSources(clip);
        return { ...item, poster, preview, full: src, ratio: clip.ratio };
      }
      const tile = photoSources(item.slug, item.size === "l" ? 1600 : 1000);
      return { ...item, poster: tile.src, full: photoSources(item.slug, 2400).src, ratio: tile.ratio };
    }),
  }));

  return (
    <>
      <section className="frame bts-intro">
        <SplitLabel as="h1" text="BTS" className="bts-title" />
        <p className="serif bts-lede">
          On the floor, on the road, in the studio and at the desk.
        </p>
      </section>
      <Journal sections={sections} />
    </>
  );
}
