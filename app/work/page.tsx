import { Suspense } from "react";
import { FilteredWorkList, WorkList, type WorkFilter, type WorkRow } from "@/components/work/WorkList";
import { clientById, clients, clientCount, isNew } from "@/lib/clients";
import { projects, tile } from "@/lib/projects";

export const metadata = { title: "Work — Mando" };

/**
 * Work: every project, newest first, filterable by client.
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

  return (
    <>
      <header className="frame page-pad page-head">
        <h1 className="page-title display">Work</h1>
        <span className="page-count meta">[{rows.length}]</span>
      </header>
      <Suspense fallback={<WorkList rows={rows} filters={filters} active={null} />}>
        <FilteredWorkList rows={rows} filters={filters} />
      </Suspense>
    </>
  );
}
