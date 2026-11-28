import { clients, isNew, projectsFor, type Client } from "@/lib/clients";
import type { Ratio } from "@/lib/clips";
import type { PhotoRatio } from "@/lib/photo-manifest";
import { tile, type Project } from "@/lib/projects";

/** What a tile on Work or Home needs to draw one project. */
export type WorkTileData = {
  slug: string;
  title: string;
  subject?: string;
  role: string;
  year: number;
  poster: string;
  preview?: string;
  ratio: Ratio | PhotoRatio;
  isNew: boolean;
};

export const workTile = (p: Project): WorkTileData => {
  const { poster, preview, ratio } = tile(p);
  return {
    slug: p.slug,
    title: p.title,
    subject: p.subject,
    role: p.role,
    year: p.year,
    poster,
    preview,
    ratio,
    isNew: isNew(p),
  };
};

export type Chapter = { client: Client; tiles: WorkTileData[]; seed: number };

/** One chapter per client with work under it, in the clients' order. */
export const chapters = (): Chapter[] =>
  clients
    .map((client, seed) => ({ client, seed, tiles: projectsFor(client.id).map(workTile) }))
    .filter((c) => c.tiles.length > 0);
