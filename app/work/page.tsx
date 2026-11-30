import { Suspense } from "react";
import type { JournalSection } from "@/components/bts/Journal";
import { SectionedWork, WorkList, type WorkRow, type WorkSection } from "@/components/work/WorkList";
import { clientById, isNew } from "@/lib/clients";
import { clipBySlug, clipSources } from "@/lib/clips";
import { photos, pieces, SECTIONS } from "@/lib/pieces";
import { photoSources, projectBySlug } from "@/lib/projects";

export const metadata = { title: "Work — Mando" };

/**
 * Work: a small label, then the work one section at a time — a client, or the
 * photographs. There is no "all": the section buttons switch what's shown, and
 * the page opens on the first. Every tile is a single film.
 *
 * The server renders the opening section (the fallback below), so the page is
 * complete before any script runs; another section in the address applies as
 * soon as it is read.
 */
export default function WorkPage() {
  const rows: WorkRow[] = pieces().map((p) => {
    const clip = clipBySlug(p.clip);
    const { poster, preview } = clipSources(clip);
    const project = projectBySlug(p.project);
    return {
      slug: p.slug,
      title: p.title,
      subject: p.subject,
      client: p.client,
      role: p.role,
      year: p.year,
      poster,
      preview,
      ratio: clip.ratio,
      isNew: p.main && project ? isNew(project) : false,
    };
  });

  const sections: WorkSection[] = [
    ...SECTIONS.map((id) => ({
      id,
      label: clientById(id).label,
      count: rows.filter((r) => r.client === id).length,
    })),
    { id: "photo", label: "Photo", count: photos().length },
  ];

  const wall: JournalSection[] = [
    {
      id: "photo",
      title: "Photo",
      frames: photos().map((ph) => {
        const tile = photoSources(ph.slug, 800);
        return {
          kind: "photo" as const,
          slug: ph.slug,
          alt: ph.alt,
          poster: tile.src,
          full: photoSources(ph.slug, 2400).src,
          ratio: tile.ratio,
        };
      }),
    },
  ];

  return (
    <>
      <h1 className="frame page-label">work</h1>
      <Suspense fallback={<WorkList rows={rows} sections={sections} wall={wall} active={SECTIONS[0]} />}>
        <SectionedWork rows={rows} sections={sections} wall={wall} />
      </Suspense>
    </>
  );
}
