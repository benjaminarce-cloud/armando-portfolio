import Image from "next/image";
import FilmPlayer from "@/components/FilmPlayer";
import { clipBySlug, clipSources } from "@/lib/clips";
import { columnsFor, isTall, rowClass, toRows } from "@/lib/breakdown";
import { aspect, ratioOf } from "@/lib/ratio";
import {
  photoSources,
  type Project,
  type ProjectMedia,
} from "@/lib/projects";

/**
 * Everything in a project, down the page.
 *
 * This is the half he asked for by name: click the golf tile and get the
 * tournament, not one clip off it. So the run is deliberately long and plain —
 * a shoot of forty frames should feel like forty frames.
 *
 * Two shapes only. A wide piece takes the full measure; verticals share a row,
 * because a 9:16 at full width is a screen and a half of scrolling for one clip
 * and the pairing is what keeps a long gallery moving. A piece alone on its
 * row is centred. The rules live in lib/breakdown.ts.
 *
 * Nothing on this page autoplays. Hovering a tile in the mosaic already showed
 * a loop; arriving here is the point at which the visitor gets to choose.
 */

export default function Breakdown({ project }: { project: Project }) {
  const shapeOf = (m: ProjectMedia) =>
    m.kind === "video" ? clipBySlug(m.slug).ratio : photoSources(m.slug).ratio;

  const columns = columnsFor(project.media.length);
  const rows = toRows(project.media, shapeOf, columns);

  return (
    <div className="space-y-4 sm:space-y-6">
      {rows.map((row) => (
        <div key={row.items[0].slug} className={rowClass(row, columns)}>
          {row.items.map((item, i) => (
            <Piece
              key={item.slug}
              item={item}
              shape={shapeOf(item)}
              columns={columns}
              priority={rows[0] === row && i === 0}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function Piece({
  item,
  shape,
  columns,
  priority,
}: {
  item: ProjectMedia;
  shape: string;
  columns: number;
  priority: boolean;
}) {
  if (item.kind === "video") {
    const clip = clipBySlug(item.slug);
    const { poster, src } = clipSources(clip);

    return (
      <figure className="piece-figure" style={{ "--r": ratioOf(clip.ratio) } as React.CSSProperties}>
        <div className="piece-box overflow-hidden bg-[color:var(--bg)]" style={{ aspectRatio: aspect(clip.ratio) }}>
          <FilmPlayer src={src} poster={poster} autoStart={false} />
        </div>
        <figcaption className="meta mt-2">
          {clip.title}
        </figcaption>
      </figure>
    );
  }

  // A three-up frame is never delivered at the width a full-bleed one is.
  const { src, ratio } = photoSources(item.slug, columns === 3 ? 1400 : 2000);

  const sizes = !isTall(shape)
    ? "100vw"
    : columns === 3
      ? "(max-width: 640px) 50vw, 33vw"
      : "(max-width: 640px) 100vw, 50vw";

  return (
    <div
      className="piece-box relative overflow-hidden bg-[color:var(--bg)]"
      style={{ aspectRatio: aspect(ratio), "--r": ratioOf(ratio) } as React.CSSProperties}
    >
      <Image
        src={src}
        alt=""
        fill
        sizes={sizes}
        className="object-cover"
        priority={priority}
      />
    </div>
  );
}
