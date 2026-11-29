import { projectBySlug } from "@/lib/projects";

/**
 * The Top 5: the home page's full-screen reel, in the order it plays.
 *
 * Chosen by hand (Nov 29, 2026). Each slide plays one clip from its project
 * and opens that project. `label` is the big word in the middle of the screen
 * — the thing people recognise — and `context` the line beside it.
 */
type Pick = { project: string; clip: string; label: string; context: string };

const PICKS: Pick[] = [
  {
    project: "cash-app",
    clip: "cash-app-bait-house",
    label: "Cash App",
    context: "Lightning Lake Bait House",
  },
  {
    project: "miles-byrd",
    clip: "miles-byrd-doc-trailer",
    label: "Beyond the Jersey",
    context: "Miles Byrd, documentary trailer",
  },
  {
    project: "world-cup-final",
    clip: "west-coast-final",
    label: "World Cup",
    context: "Final, New York City",
  },
  {
    project: "ncaa-golf",
    clip: "golf-natty",
    label: "NCAA",
    context: "Golf Championships, postcards",
  },
  {
    project: "aztec-season",
    clip: "march-madness",
    label: "March Madness",
    context: "Aztec Basketball",
  },
];

export type Featured = Pick & { year: number };

export const featured: Featured[] = PICKS.map((p) => ({
  ...p,
  year: projectBySlug(p.project)?.year ?? 2026,
}));
