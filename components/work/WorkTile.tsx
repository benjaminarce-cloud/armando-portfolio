import Link from "@/components/shell/TransitionLink";
import TilePreview from "@/components/TilePreview";
import { shapeOf } from "@/lib/layout";
import { TILE_RATIO_CLASS } from "@/lib/projects";
import type { WorkTileData } from "@/lib/work";

/**
 * One project on Work: its cover, playing, and what it is.
 *
 * The loop plays on its own when the tile is near the screen (TilePreview's
 * `auto` mode, which also stops it once it has scrolled well past), so a
 * chapter reads like a reel without twenty videos downloading at once.
 *
 * `col` and `offset` come from lib/layout.ts and are handed to CSS as custom
 * properties, so a phone can ignore them and stack the tiles instead.
 */
export default function WorkTile({
  tile,
  col,
  offset,
  sizes,
  className = "",
}: {
  tile: WorkTileData;
  col?: string;
  offset?: number;
  sizes: string;
  className?: string;
}) {
  const style = {
    ...(col ? { "--col": col } : {}),
    ...(offset ? { "--offset": `${offset}px` } : {}),
  } as React.CSSProperties;

  return (
    <Link
      href={`/work/${tile.slug}`}
      className={`work-tile group ${className}`}
      style={style}
      data-shape={shapeOf(tile.ratio)}
    >
      <div className={`work-tile-media ${TILE_RATIO_CLASS[tile.ratio]}`}>
        <TilePreview
          poster={tile.poster}
          preview={tile.preview}
          alt={tile.subject ? `${tile.title}, ${tile.subject}` : tile.title}
          sizes={sizes}
          mode="auto"
        />
      </div>
      <div className="work-tile-cap">
        <span className="work-tile-title">{tile.title}</span>
        {tile.isNew ? <span className="new-mark">New</span> : null}
        {tile.subject ? <span className="meta">{tile.subject}</span> : null}
      </div>
    </Link>
  );
}
