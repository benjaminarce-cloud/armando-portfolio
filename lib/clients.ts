import { projects, type Project } from "@/lib/projects";

/**
 * Who the work was made with.
 *
 * Armando asked for the work page to be organised by client — "SDSU
 * Basketball, NFL, Cash App, Kendra Scott, etc." — so those four lead, in his
 * order, and the rest follow by how much there is. A project names its client
 * in lib/projects.ts; everything here is derived from that, counts included,
 * so a new drop only ever touches the project list.
 *
 * `line` is a fact about the client relationship, or nothing. Nothing on this
 * site is a slogan he didn't write.
 */

export type ClientId =
  | "sdsu-basketball"
  | "nfl"
  | "cash-app"
  | "kendra-scott"
  | "redken"
  | "nascar"
  | "ncaa"
  | "fifa"
  | "sdsu-athletics"
  | "also";

export type Client = { id: ClientId; label: string; line: string };

export const clients: Client[] = [
  { id: "sdsu-basketball", label: "SDSU Basketball", line: "San Diego State men’s basketball" },
  { id: "nfl", label: "NFL", line: "" },
  { id: "cash-app", label: "Cash App", line: "Lightning Lake Bait House, ComplexCon 2026" },
  { id: "kendra-scott", label: "Kendra Scott", line: "Texas gameday" },
  { id: "redken", label: "Redken", line: "All Soft, 5th Avenue NYC" },
  { id: "nascar", label: "NASCAR", line: "San Diego, official livestream" },
  { id: "ncaa", label: "NCAA", line: "Golf championships" },
  { id: "fifa", label: "FIFA", line: "World Cup" },
  { id: "sdsu-athletics", label: "SDSU Athletics", line: "Volleyball, soccer, softball, track and field" },
  { id: "also", label: "Also", line: "" },
];

/** The reel is the hero's footage, not a piece of client work. */
const OFF_THE_LIST = new Set(["reel"]);

export const projectsFor = (id: ClientId): Project[] =>
  projects.filter((p) => p.client === id && !OFF_THE_LIST.has(p.slug));

export const clientCount = (id: ClientId) => projectsFor(id).length;

export const clientById = (id: ClientId) => clients.find((c) => c.id === id)!;

/** Drops are "YYYY-MM", so the newest is the greatest string. */
export const NEWEST_DROP = projects
  .map((p) => p.drop)
  .filter((d): d is string => Boolean(d))
  .sort()
  .at(-1)!;

export const isNew = (p: Project) => p.drop === NEWEST_DROP;
