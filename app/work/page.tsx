import { Suspense } from "react";
import Link from "@/components/shell/TransitionLink";
import Showreel from "@/components/work/Showreel";
import { FilteredWorkList, WorkList, type WorkFilter, type WorkRow } from "@/components/work/WorkList";
import { clipBySlug, clipSources } from "@/lib/clips";
import { clientById, clients, clientCount, isNew } from "@/lib/clients";
import { projects, tile } from "@/lib/projects";

export const metadata = { title: "Work — Mando" };

/**
 * Work: a small label, the showreel full width, then every project, newest
 * first, filterable by client.
 *
 * The server renders the whole list (the fallback below), so the page is
 * complete before any script runs; the filter applies as soon as the address
 * is read.
 */
export default function WorkPage() {
  const rows: WorkRow[] = projects
    .filter((p) => p.slug !== "reel")
    .map((p) => {
      const t = tile(p);
      const c = clientById(p.client);
      return {
        slug: p.slug,
        title: p.title,
        subject: p.subject,
        client: { id: c.id, label: c.label },
        kind: p.kind,
        role: p.role,
        year: p.year,
        poster: t.poster,
        preview: t.preview,
        ratio: t.ratio,
        isNew: isNew(p),
      };
    });

  const filters: WorkFilter[] = clients
    .map((c) => ({ id: c.id, label: c.label, count: clientCount(c.id) }))
    .filter((f) => f.count > 0);

  const reel = clipBySlug("reel-2026");
  const reelSources = clipSources(reel);

  return (
    <>
      <h1 className="frame page-label">work</h1>
      <Showreel poster={reelSources.poster} stream={reelSources.stream} src={reelSources.src} ratio={reel.ratio} />
      <div className="frame showreel-foot meta">
        <span>reel, 2026</span>
        <Link href="/work/reel" className="text-link">
          watch with sound
        </Link>
      </div>
      <Suspense fallback={<WorkList rows={rows} filters={filters} active={null} />}>
        <FilteredWorkList rows={rows} filters={filters} />
      </Suspense>
    </>
  );
}
