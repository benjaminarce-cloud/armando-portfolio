import Link from "@/components/shell/TransitionLink";
import SplitLabel from "@/components/work/SplitLabel";
import WorkTile from "@/components/work/WorkTile";
import { chapterLayout, placements, shapeOf } from "@/lib/layout";
import type { Chapter } from "@/lib/work";

/**
 * One client: its name across the page, its work under it, and a plain list.
 *
 * The label pins while the tiles pass beneath it. Labels alternate solid and
 * outlined down the page, the way the Claude Design board set them.
 *
 * A client with one or two pieces is not given a grid it cannot fill: the
 * label runs vertically beside the work instead, with the credit alongside.
 */
/**
 * The most pieces a chapter plays as tiles. SDSU Basketball has twenty-odd
 * projects, and as tiles they ran thirteen thousand pixels before the next
 * client began. The newest ten play; the list under them has every one.
 */
const GRID_MAX = 10;

export default function ClientChapter({ chapter, index }: { chapter: Chapter; index: number }) {
  const { client, tiles, seed } = chapter;
  const outline = index % 2 === 1;

  if (chapterLayout(tiles.length) === "feature") {
    const lead = tiles[0];
    return (
      <section id={client.id} className="chapter chapter-feature frame">
        <SplitLabel text={client.label} outline={outline} className="chapter-label-vertical" />
        <div className="feature-work">
          {tiles.map((t, i) => (
            <WorkTile
              key={t.slug}
              tile={t}
              className={`feature-tile feature-tile-${shapeOf(t.ratio)} ${i > 0 ? "feature-tile-second" : ""}`}
              sizes="(min-width: 900px) 40vw, 100vw"
            />
          ))}
        </div>
        <div className="feature-meta">
          {client.line ? <p className="serif feature-line">{client.line}</p> : null}
          <p className="meta">
            {lead.role}, {lead.year}
          </p>
        </div>
      </section>
    );
  }

  const shown = tiles.slice(0, GRID_MAX);
  const spots = placements(shown.map((t) => shapeOf(t.ratio)), seed);

  return (
    <section id={client.id} className="chapter">
      <div className="frame chapter-head">
        <SplitLabel text={client.label} outline={outline} pin className="chapter-label" />
        <p className="meta chapter-meta">
          {client.line ? <span>{client.line}</span> : null}
          <span>{tiles.length} projects</span>
        </p>
      </div>

      <div className="frame work-grid">
        {shown.map((t, i) => (
          <WorkTile
            key={t.slug}
            tile={t}
            col={spots[i].col}
            offset={spots[i].offset}
            sizes={shapeOf(t.ratio) === "wide" ? "(min-width: 900px) 55vw, 100vw" : "(min-width: 900px) 28vw, 50vw"}
          />
        ))}
      </div>

      <ul className="frame chapter-rows">
        {tiles.map((t) => (
          <li key={t.slug}>
            <Link href={`/work/${t.slug}`} className="chapter-row">
              <span className="chapter-row-title">{t.title}</span>
              <span className="chapter-row-subject">{t.subject}</span>
              <span className="chapter-row-role">{t.role}</span>
              <span className="chapter-row-year">{t.year}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
