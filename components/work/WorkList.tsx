"use client";

import NextLink from "next/link";
import { useSearchParams } from "next/navigation";
import Journal, { type JournalSection } from "@/components/bts/Journal";
import TilePreview from "@/components/TilePreview";
import Link from "@/components/shell/TransitionLink";
import { aspect, ratioOf } from "@/lib/ratio";

export type WorkRow = {
  slug: string;
  title: string;
  subject?: string;
  client: string;
  role: string;
  year: number;
  poster: string;
  preview?: string;
  ratio: string;
  isNew: boolean;
};

export type WorkSection = { id: string; label: string; count: number };

/**
 * Work, one section at a time: a client's films as numbered rows — the film
 * large on the left at its own shape, what it is on the right — or, under
 * Photo, every photograph as one wall. There is no "all".
 *
 * The section is the query string (/work?client=nfl), so a section can be
 * linked to; a film's page links back to its section that way.
 */
export function WorkList({
  rows,
  sections,
  wall,
  active,
}: {
  rows: WorkRow[];
  sections: WorkSection[];
  wall: JournalSection[];
  active: string;
}) {
  const shown = rows.filter((r) => r.client === active);
  const label = sections.find((s) => s.id === active)?.label ?? "";

  return (
    <>
      <nav aria-label="Sections" className="frame work-filter">
        {sections.map((s, i) => (
          <NextLink
            key={s.id}
            href={i === 0 ? "/work" : `/work?client=${s.id}`}
            scroll={false}
            className="chip"
            aria-current={active === s.id ? "true" : undefined}
          >
            {s.label} <span className="chip-count">{s.count}</span>
          </NextLink>
        ))}
      </nav>

      {active === "photo" ? (
        <div className="work-photos">
          <Journal sections={wall} />
        </div>
      ) : (
        <ol className="frame work-list">
          {shown.map((r, i) => (
            <li key={r.slug} className="work-row">
              <span className="work-index meta">#{String(i + 1).padStart(2, "0")}</span>

              <Link
                href={`/work/${r.slug}`}
                className="work-media"
                style={{ aspectRatio: aspect(r.ratio), "--r": ratioOf(r.ratio) } as React.CSSProperties}
                aria-label={`${r.title}, ${label}`}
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
                {r.subject ? <p className="work-subject">{r.subject}</p> : null}
                <ul className="work-tags">
                  <li className="tag tag-kind">Film</li>
                  <li className="tag">{r.role}</li>
                  {r.isNew ? <li className="tag tag-new">New</li> : null}
                </ul>
              </div>

              <span className="work-year">{r.year}</span>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/** Work with its section read from the address; the first section when there is none. */
export function SectionedWork(props: { rows: WorkRow[]; sections: WorkSection[]; wall: JournalSection[] }) {
  const asked = useSearchParams().get("client");
  const active = props.sections.some((s) => s.id === asked) ? (asked as string) : props.sections[0].id;
  return <WorkList {...props} active={active} />;
}
