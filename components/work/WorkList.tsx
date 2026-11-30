"use client";

import NextLink from "next/link";
import { useSearchParams } from "next/navigation";
import TilePreview from "@/components/TilePreview";
import Link from "@/components/shell/TransitionLink";
import { aspect, ratioOf } from "@/lib/ratio";

export type WorkRow = {
  slug: string;
  title: string;
  subject?: string;
  client: { id: string; label: string };
  kind: "video" | "photo";
  role: string;
  year: number;
  poster: string;
  preview?: string;
  ratio: string;
  isNew: boolean;
};

export type WorkFilter = { id: string; label: string; count: number };

/**
 * Work as This Was Major lists its portfolio: one row per project, numbered,
 * the work large on the left and what it is on the right.
 *
 * The big word is the project and the client sits under it in red — twenty-two
 * rows that all read SDSU BASKETBALL would say nothing. Each piece keeps its
 * own shape: a landscape spans the media column, a vertical stands in it at
 * the same height cap, narrower, never cropped to fit a box.
 *
 * The filter is the query string (/work?client=nfl), so a filtered list can be
 * linked to — a project page links back to its client that way.
 */
export function WorkList({ rows, filters, active }: { rows: WorkRow[]; filters: WorkFilter[]; active: string | null }) {
  const shown = active ? rows.filter((r) => r.client.id === active) : rows;

  return (
    <>
      <nav aria-label="Filter by client" className="frame work-filter">
        <NextLink href="/work" scroll={false} className="chip" aria-current={active === null ? "true" : undefined}>
          All <span className="chip-count">{rows.length}</span>
        </NextLink>
        {filters.map((f) => (
          <NextLink
            key={f.id}
            href={`/work?client=${f.id}`}
            scroll={false}
            className="chip"
            aria-current={active === f.id ? "true" : undefined}
          >
            {f.label} <span className="chip-count">{f.count}</span>
          </NextLink>
        ))}
      </nav>

      <ol className="frame work-list">
        {shown.map((r, i) => (
          <li key={r.slug} className="work-row">
            <span className="work-index meta">#{String(i + 1).padStart(2, "0")}</span>

            <Link
              href={`/work/${r.slug}`}
              className="work-media"
              style={{ aspectRatio: aspect(r.ratio), "--r": ratioOf(r.ratio) } as React.CSSProperties}
              aria-label={`${r.title}, ${r.client.label}`}
            >
              <TilePreview
                poster={r.poster}
                preview={r.preview}
                alt=""
                sizes="(min-width: 900px) 56vw, 100vw"
                mode="auto"
              />
            </Link>

            <div className="work-info">
              <Link href={`/work/${r.slug}`} className="work-title display">
                {r.title}
              </Link>
              <p className="work-client">{r.client.label}</p>
              {r.subject ? <p className="work-subject">{r.subject}</p> : null}
              <ul className="work-tags">
                <li className="tag tag-kind">{r.kind === "video" ? "Film" : "Photo"}</li>
                <li className="tag">{r.role}</li>
                {r.isNew ? <li className="tag tag-new">New</li> : null}
              </ul>
            </div>

            <span className="work-year">{r.year}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

/** The list with the filter read from the address. */
export function FilteredWorkList(props: { rows: WorkRow[]; filters: WorkFilter[] }) {
  const client = useSearchParams().get("client");
  const active = props.filters.some((f) => f.id === client) ? client : null;
  return <WorkList {...props} active={active} />;
}
