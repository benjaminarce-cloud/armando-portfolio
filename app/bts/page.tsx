import Journal, { type JournalSection } from "@/components/bts/Journal";
import { journal } from "@/lib/bts";
import { clipBySlug, clipSources } from "@/lib/clips";
import { photoSources } from "@/lib/projects";

export const metadata = { title: "BTS — Mando" };

/**
 * Behind the scenes: him at work, in four rooms.
 *
 * Sources are resolved here on the server so the journal itself only lays
 * things out. A still is drawn at a column's size and opened at full size; a
 * clip loops in place and opens as the film.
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
      const tile = photoSources(item.slug, 1000);
      return { ...item, poster: tile.src, full: photoSources(item.slug, 2400).src, ratio: tile.ratio };
    }),
  }));

  return (
    <>
      <header className="frame page-pad page-head">
        <h1 className="page-title display">BTS</h1>
        <span className="page-count meta">[{sections.reduce((n, s) => n + s.frames.length, 0)}]</span>
      </header>
      <p className="frame page-lede">On the floor, on the road, in the studio and at the desk.</p>
      <Journal sections={sections} />
    </>
  );
}
