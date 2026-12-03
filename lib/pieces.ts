import type { ClientId } from "@/lib/clients";
import { clipBySlug } from "@/lib/clips";
import { projects, type Project } from "@/lib/projects";

/**
 * The work as single pieces.
 *
 * Armando asked for no collections: a tile is one film and opening it shows
 * that film, nothing else. So every film in every project is a piece of its
 * own. A project's main film keeps the project's address and name (the names
 * he gave them); its other films take their own names, with the project's
 * context added where the film's name alone would mean little.
 *
 * Photographs are not pieces: they all go to the photo section together.
 */

export type Piece = {
  slug: string;
  title: string;
  subject?: string;
  client: ClientId;
  year: number;
  role: string;
  /** The film. */
  clip: string;
  /** The project it came from. */
  project: string;
  /** True for a project's main film, which keeps the project's address and notes. */
  main: boolean;
};

export type PhotoItem = { slug: string; project: string; alt: string };

/**
 * The sections of Work, in order; it opens on the first. Photo follows them.
 * FIFA (the World Cup Final, a section of its own at his ask) sits with the
 * other big leagues, between NCAA and NFL. Redken, the newest client, comes
 * straight after the section the page opens on, the way a new drop leads.
 */
export const SECTIONS: ClientId[] = ["sdsu-basketball", "redken", "cash-app", "ncaa", "fifa", "nfl", "kendra-scott", "sdsu-athletics", "also"];

/**
 * Photos of Armando himself, kept out of the Photo section at his ask: the
 * NASCAR frames that came back from his weekend as livestream cam op show him
 * working, not his photography. They stay in the project's record.
 */
export const OF_HIM = new Set(["nascar-000000010025-5", "nascar-img-7072-9", "nascar-img-6877-5", "nascar-img-6878"]);

/** Pieces that lead their section, in this order, ahead of everything else. */
const FIRST: string[] = ["miles-byrd", "march-madness", "color-grades"];

/**
 * Names for films that are not a project's main one, where the film's own
 * name needs its project to make sense. Anything not here uses the film's
 * own name.
 */
const NAMES: Record<string, { title?: string; slug?: string }> = {
  "maryland-pregame": { title: "Maryland Pregame" },
  // The project's address belongs to the teaser, its main film.
  "players-era": { title: "Players Era", slug: "players-era-film" },
  "complex-deliverable": { title: "Complex" },
  "volleyball-media-day": { title: "Volleyball Media Day Cutdown" },
  "byrd-spotlight": { title: "Miles Byrd Spotlight" },
  "schedule-release-timeline": { title: "Schedule Release Timeline" },
  "football-game-timeline": { title: "Football Game Timeline" },
  "elzie-dump": { title: "Elzie Highlights" },
  "offszn-recap": { title: "Offseason Recap" },
  "offszn-vhs": { title: "Offseason VHS" },
  "strictly-week-7": { title: "Strictly Run Club, Week Seven" },
  "strictly-fall-recap": { title: "Strictly Run Club, Fall '25 Recap" },
  "track-25": { title: "Track & Field Portraits" },
};

const work = () => projects.filter((p) => p.slug !== "reel");

function piecesOf(p: Project): Piece[] {
  const films = p.media.filter((m) => m.kind === "video").map((m) => m.slug);
  // The main film first, then the rest in the order the project lists them.
  const ordered = films.includes(p.cover) ? [p.cover, ...films.filter((f) => f !== p.cover)] : films;
  return ordered.map((clip, i) => {
    const main = i === 0;
    const named = NAMES[clip];
    return {
      slug: main ? p.slug : (named?.slug ?? clip),
      title: main ? p.title : (named?.title ?? clipBySlug(clip).title),
      subject: main ? p.subject : (p.subject ?? p.title),
      client: p.client,
      year: p.year,
      role: p.role,
      clip,
      project: p.slug,
      main,
    };
  });
}

/** Every piece, section by section, each section led by its FIRST pieces. */
export function pieces(): Piece[] {
  const all = work().flatMap(piecesOf);
  return SECTIONS.flatMap((section) => {
    const here = all.filter((p) => p.client === section);
    const lead = FIRST.flatMap((slug) => here.filter((p) => p.slug === slug));
    return [...lead, ...here.filter((p) => !lead.includes(p))];
  }).concat(all.filter((p) => !SECTIONS.includes(p.client)));
}

export const piecesIn = (section: ClientId): Piece[] => pieces().filter((p) => p.client === section);

export const pieceBySlug = (slug: string): Piece | undefined => pieces().find((p) => p.slug === slug);

/** Every photograph in the work, once, in project order, except the ones of him. */
export function photos(): PhotoItem[] {
  const seen = new Set<string>();
  return work().flatMap((p) =>
    p.media
      .filter((m) => m.kind === "photo" && !OF_HIM.has(m.slug) && !seen.has(m.slug) && seen.add(m.slug))
      .map((m) => ({ slug: m.slug, project: p.slug, alt: p.subject ? `${p.title}, ${p.subject}` : p.title }))
  );
}
