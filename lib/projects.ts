import type { ClientId } from "@/lib/clients";
import { clipBySlug, clipSources, type Ratio } from "@/lib/clips";
import { imageUrl } from "@/lib/media";
import { PHOTO_MANIFEST, photosByPrefix, type PhotoRatio } from "@/lib/photo-manifest";

/**
 * The index, as projects rather than as pieces.
 *
 * The old build listed films and photographs separately and flat: every tile
 * was one finished thing, and clicking it gave you that one thing. What he
 * actually shoots is shoots — a tournament, a hospital visit, a season — and
 * what he asked for is the tile that opens into the whole of one. So a project
 * is the unit here, and a piece is something a project contains.
 *
 * Some projects hold thirty frames and eleven clips; plenty hold exactly one.
 * A project of one is not a special case — it is a single-piece shoot, and it
 * gets the same tile and the same page as the rest.
 *
 * Order is the order of the mosaic, and the mosaic fills column by column, so
 * the list is written to alternate tall against wide. Nothing about that is
 * load-bearing: reordering changes only how the columns stack.
 */

export type ProjectMedia =
  | { kind: "video"; slug: string }
  | { kind: "photo"; slug: string };

export type Project = {
  slug: string;
  title: string;
  /** The small line above the title — who or where. */
  subject?: string;
  year: number;
  /** Which of the two filters it answers to. */
  kind: "video" | "photo";
  /** What he did on it, shown as the credit on the project page. */
  role: string;
  /**
   * Only where there is something to say that the frames don't. An array is
   * rendered as separate paragraphs, so copy written in beats keeps them.
   */
  note?: string | string[];
  /** Where the finished piece lives in full, when it is published elsewhere. */
  link?: { label: string; href: string };
  /** Who it was made with — see lib/clients.ts. */
  client: ClientId;
  /**
   * The monthly drop it arrived in, as "YYYY-MM". Work from before the drops
   * were dated has none. The newest drop is what the site marks as new.
   */
  drop?: string;
  /** The piece whose still becomes the tile. Must be in `media`. */
  cover: string;
  media: ProjectMedia[];
};

// Both dedupe, because a shoot is usually written as "these frames lead, then
// the rest of the folder" — and the folder still contains the ones that lead.
// First mention wins, so the hand-picked openers keep their place at the top.
const video = (...slugs: string[]): ProjectMedia[] =>
  [...new Set(slugs)].map((slug) => ({ kind: "video", slug }));

const photo = (...slugs: string[]): ProjectMedia[] =>
  [...new Set(slugs)].map((slug) => ({ kind: "photo", slug }));

const DIRECTOR = "Director / Editor";
const DP = "Director of Photography / Editor";
const PHOTOGRAPHER = "Photographer";

export const projects: Project[] = [
  // The order of the wall.
  //
  // The newest drop leads. Position here does not pick a tile's column —
  // packColumns deals by height — but it does pick its row: each column is put
  // back into this order, so whatever is written first lands in the top row of
  // its column. A drop filed further down sits a screen or more below the fold
  // however good it is, which is where the October volleyball cut ended up
  // before it was moved up here.
  //
  // After the newest drop come the five he asked for by name, in his order.
  // What follows is strongest first: the pieces that stop you, then the shoots
  // with depth behind them, then the quieter one-offs, then the studies.

  // Redken, delivered in December after the month's drop: the All Soft
  // glambot shoot at Redken 5th Avenue NYC, five films and a client of its
  // own. Each film is its own project, so each carries the New mark.
  {
    slug: "redken",
    title: "Maneater",
    client: "redken",
    drop: "2026-12",
    subject: "Redken All Soft — 5th Avenue NYC",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "redken-maneater",
    media: video("redken-maneater"),
  },

  {
    slug: "redken-looks",
    title: "All Soft Looks",
    client: "redken",
    drop: "2026-12",
    subject: "Redken All Soft — 5th Avenue NYC",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "redken-looks",
    media: video("redken-looks"),
  },

  {
    slug: "redken-betsy",
    title: "Starring Betsy Moulthrop",
    client: "redken",
    drop: "2026-12",
    subject: "Redken All Soft",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "redken-betsy",
    media: video("redken-betsy"),
  },

  {
    slug: "redken-black-and-white",
    title: "All Soft in Black and White",
    client: "redken",
    drop: "2026-12",
    subject: "Redken All Soft",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "redken-bw",
    media: video("redken-bw"),
  },

  {
    slug: "redken-workflow",
    title: "Glambot Workflow",
    client: "redken",
    drop: "2026-12",
    subject: "Redken All Soft — Behind the Scenes",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "redken-bts",
    media: video("redken-bts"),
  },

  // The December drop: the Players Era trip, four pregames and a game cine
  // for Aztec basketball, and the Complex cut that joins the Cash App shoot.
  {
    slug: "maryland",
    title: "Maryland Recap",
    client: "sdsu-basketball",
    drop: "2026-12",
    subject: "Aztec Basketball — Pregame and Recap",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "maryland-recap",
    media: video("maryland-pregame", "maryland-recap"),
  },

  {
    slug: "players-era",
    title: "Players Era Teaser",
    client: "sdsu-basketball",
    drop: "2026-12",
    subject: "Aztec Basketball",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "players-era-teaser",
    media: video("players-era-teaser", "players-era"),
  },

  {
    slug: "cash-app",
    title: "Cash App Activation Recap",
    client: "cash-app",
    drop: "2026-12",
    subject: "Lightning Lake Bait House — Los Angeles",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "cash-app-bait-house",
    media: video("cash-app-bait-house", "complex-deliverable"),
  },

  {
    slug: "usc",
    title: "USC Slow Mo Highlights",
    client: "sdsu-basketball",
    drop: "2026-12",
    subject: "Aztec Basketball — Game Cine",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "usc-cine",
    media: video("usc-cine"),
  },

  {
    slug: "gladden",
    title: "Colorado Pregame",
    client: "sdsu-basketball",
    drop: "2026-12",
    subject: "Aztec Basketball",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "gladden",
    media: video("gladden"),
  },

  {
    slug: "nm-state",
    title: "New Mexico State",
    client: "sdsu-basketball",
    drop: "2026-12",
    subject: "Aztec Basketball — Pregame",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "nm-state-pregame",
    media: video("nm-state-pregame"),
  },

  {
    slug: "long-beach",
    title: "Long Beach",
    client: "sdsu-basketball",
    drop: "2026-12",
    subject: "Aztec Basketball — Pregame",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "long-beach-pregame",
    media: video("long-beach-pregame"),
  },

  // The November drop.
  {
    slug: "kendra-scott",
    title: "Kendra Scott Campaign Spot",
    client: "kendra-scott",
    drop: "2026-11",
    subject: "Texas Gameday",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "kendra-scott-gameday",
    media: video("kendra-scott-gameday"),
  },

  {
    slug: "game-one",
    title: "Fullerton",
    client: "sdsu-basketball",
    drop: "2026-11",
    subject: "Aztec Basketball — Pregame",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "pregame-game-one",
    media: video("pregame-game-one"),
  },


  // From the October drop: its finished intro had been left where the old
  // rough cut sat, two-thirds of the way down the wall.
  {
    slug: "volleyball",
    title: "Volleyball Media Day",
    client: "sdsu-athletics",
    drop: "2026-10",
    subject: "Aztec Volleyball",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "volleyball-2026",
    media: video("volleyball-2026", "volleyball-media-day"),
  },

  {
    slug: "world-cup-final",
    title: "World Cup Final",
    client: "fifa",
    subject: "New York City",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "west-coast-final",
    media: video("west-coast-final"),
  },

  {
    slug: "cam-ward",
    title: "Cam Ward Camp",
    client: "nfl",
    subject: "Under Armour QB Academy",
    year: 2025,
    kind: "video",
    role: DIRECTOR,
    cover: "cam-ward",
    media: video("cam-ward"),
  },

  {
    slug: "carnell-tate",
    title: "Carnell Tate",
    client: "nfl",
    subject: "Portrait",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "carnell-tate",
    media: video("carnell-tate"),
  },

  {
    slug: "miles-byrd",
    title: "Beyond the Jersey",
    client: "sdsu-basketball",
    subject: "Miles Byrd",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    link: {
      label: "Watch on YouTube",
      href: "https://www.youtube.com/watch?v=PEtrScv564s&t=1s",
    },
    cover: "miles-byrd-doc-trailer",
    media: [
      ...video(
        "miles-byrd-doc-trailer",
        "byrd-spotlight",
        "byrd-steal-and-one",
        "byrd-intro-clip"
      ),
      // Him crossing campus with a bag. It was filed under graduation, where
      // it was the only frame of a subject the rest of that shoot never shows.
      ...photo("campus-walk"),
    ],
  },

  {
    slug: "ncaa-golf",
    title: "NCAA Golf Championships",
    client: "ncaa",
    subject: "Postcards — Eleven Parts",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    note: "The championships shot as a set of held frames rather than as a recap. They play in sequence.",
    cover: "golf-natty",
    media: video(
      "golf-natty",
      "golf-team",
      "golf-drives",
      "golf-vhs",
      "golf-putts",
      "golf-still-1",
      "golf-still-2",
      "golf-still-3",
      "golf-still-4",
      "golf-box",
      "golf-board"
    ),
  },

  // The September drop.
  {
    slug: "schedule-release",
    title: "Schedule Release",
    client: "sdsu-basketball",
    drop: "2026-09",
    subject: "Aztec Basketball",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    note: "The court was built in Blender and the dates set in Fusion. The breakdowns follow the film.",
    cover: "schedule-release",
    media: video(
      "schedule-release",
      "schedule-release-blender",
      "schedule-release-fusion",
      "schedule-release-timeline"
    ),
  },

  {
    slug: "tecs-on-film",
    title: "Tecs on Film",
    client: "sdsu-basketball",
    drop: "2026-09",
    subject: "Aztec Basketball — 35mm",
    year: 2026,
    kind: "photo",
    role: PHOTOGRAPHER,
    cover: "tecs-000000010029",
    media: photo("tecs-000000010029", ...photosByPrefix("tecs")),
  },

  {
    slug: "blackout",
    title: "Blackout Promo",
    client: "sdsu-basketball",
    drop: "2026-09",
    subject: "Aztec Basketball — Trailer",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "blackout-trailer",
    media: video("blackout-trailer"),
  },

  {
    slug: "football-game",
    title: "At the Football Game",
    client: "sdsu-basketball",
    drop: "2026-09",
    subject: "Aztec Basketball",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "football-game",
    media: video("football-game", "football-game-timeline"),
  },

  {
    slug: "day-at-the-races",
    title: "Day at the Races",
    client: "also",
    drop: "2026-09",
    subject: "Recap",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "day-at-the-races",
    media: video("day-at-the-races"),
  },

  {
    slug: "soccer",
    title: "Aztec Women's Soccer Media Day",
    client: "sdsu-athletics",
    drop: "2026-10",
    subject: "Soccer",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "soccer-media-day",
    media: video("soccer-media-day"),
  },

  {
    slug: "reel",
    title: "Reel",
    client: "also",
    subject: "Selected Work",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "reel-2026",
    media: video("reel-2026"),
  },

  {
    slug: "aztec-season",
    title: "Intro Video 2025",
    client: "sdsu-basketball",
    subject: "The Season",
    year: 2026,
    kind: "video",
    role: DP,
    cover: "season-trailer-2526",
    media: video(
      "season-trailer-2526",
      "season-trailer-2425",
      "its-just-basketball",
      "intro-looks",
      "march-madness",
      "nevada-shootaround",
      "san-jose-state-recap"
    ),
  },

  {
    slug: "chase",
    title: "Blenders Eyewear",
    client: "also",
    subject: "Chase Fisher — Documentary Trailer",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    link: {
      label: "Watch on YouTube",
      href: "https://www.youtube.com/watch?v=X4s6ZiFHgpk",
    },
    cover: "chase-trailer",
    media: video("chase-trailer"),
  },

  {
    slug: "nascar",
    title: "NASCAR San Diego",
    client: "nascar",
    subject: "Official Livestream",
    year: 2026,
    kind: "photo",
    // Not shot as a photographer: the stills are what came back from a weekend
    // spent operating a camera. One frame carries the role burned across it —
    // "NASCAR SAN DIEGO / ROLE: LIVESTREAM CAM OP."
    role: "Camera Operator",
    note: [
      "Spent last weekend as a cam op for the official livestream of the NASCAR San Diego race. Covered the garage and pits area, for a live behind the scenes look at the teams, mechanics, and cars before the race, while also capturing interviews throughout the event.",
      "A historic race celebrating America's 250th anniversary.",
    ],
    cover: "nascar-000000010025-5",
    media: photo(
      "nascar-000000010025-5", // in the garage, black and white
      "nascar-img-7072-9",     // the Haas Factory Team pit
      "nascar-img-6877-5",     // shooting down onto the grid
      "nascar-img-6878",       // over the pit wall
      "nascar-img-7085-5",     // the paddock, flags up
      "nascar-img-7100-5",     // the 00 car
      "nascar-img-7112-5",     // a crew member and the car
      "nascar-img-7101-5",     // the case, packed
      "nascar-img-7105-5"      // the bodies, black and white
    ),
  },

  {
    slug: "trell",
    title: "Mic'd Up",
    client: "sdsu-basketball",
    subject: "Trell",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "trell-mic-up",
    media: video("trell-mic-up"),
  },

  {
    slug: "suit-state",
    title: "Suits",
    client: "sdsu-basketball",
    subject: "Aztec Basketball",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "suit-state",
    media: video("suit-state"),
  },

  {
    slug: "jaelan-phillips",
    title: "Jaelan Phillips",
    client: "nfl",
    subject: "Loma Linda",
    year: 2026,
    kind: "photo",
    role: PHOTOGRAPHER,
    note: "A hospital visit that was about more than signed jerseys — showing up for kids facing what no child should have to, and reminding them they are not fighting it alone.",
    cover: "jaelan-phillips-jersey",
    media: photo(
      "jaelan-phillips-jersey",
      "jaelan-phillips-signing",
      ...photosByPrefix("jaelan"),
      // A second visit, in a Dolphins jersey rather than a Panthers one.
      "community-visit",
      // His own football camp, in Redlands.
      "bball-1a7a8620",
      "bball-1a7a8681"
    ),
  },

  {
    slug: "matthew-stafford",
    title: "Matthew Stafford",
    client: "nfl",
    subject: "Miller Children's",
    year: 2026,
    kind: "photo",
    role: PHOTOGRAPHER,
    cover: "stafford-visit",
    media: photo("stafford-visit", "stafford-ball", ...photosByPrefix("stafford")),
  },

  {
    slug: "aztec-practice",
    title: "Practice",
    client: "sdsu-basketball",
    subject: "Aztec Basketball — Postcards",
    year: 2026,
    kind: "video",
    role: DP,
    note: "The same held-frame idea as the golf set, turned on a practice gym.",
    cover: "practice-postcard-1",
    media: video(
      "practice-postcard-1",
      "practice-postcard-2",
      "practice-postcard-3",
      "practice-postcard-4",
      "practice-postcard-5",
      "practice-postcard-6",
      "practice-postcard-7",
      "practice-postcard-8",
      "practice-new-person",
      "practice-727",
      "practice-sept-2"
    ),
  },

  {
    slug: "elzie",
    title: "Elzie",
    client: "sdsu-basketball",
    subject: "Aztec Basketball",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "elzie-20",
    media: video("elzie-20", "elzie-dump"),
  },

  {
    slug: "tae",
    title: "The Dunk",
    client: "sdsu-basketball",
    subject: "Tae",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "tae-dunk",
    media: video("tae-dunk"),
  },

  {
    slug: "offseason",
    title: "Offseason",
    client: "sdsu-basketball",
    subject: "Aztec Basketball",
    year: 2026,
    kind: "video",
    role: DP,
    cover: "offszn-wk1",
    media: video("offszn-wk1", "offszn-recap", "offszn-vhs"),
  },

  {
    slug: "strictly-run-club",
    title: "Strictly Run Club",
    client: "also",
    subject: "San Diego",
    year: 2025,
    kind: "video",
    role: DIRECTOR,
    cover: "strictly-finale",
    media: video("strictly-finale", "strictly-week-7", "strictly-fall-recap"),
  },

  {
    slug: "ghost-town",
    title: "Ghost Town",
    client: "also",
    subject: "Short",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "ghost-town",
    media: video("ghost-town"),
  },

  {
    slug: "graduation",
    title: "Graduation",
    client: "sdsu-athletics",
    subject: "San Diego State",
    year: 2026,
    kind: "photo",
    role: PHOTOGRAPHER,
    cover: "grad-hepner",
    // Named one at a time rather than taken wholesale off the folder.
    //
    // The shoot delivered forty-six frames and they are genuinely different
    // exposures, but they are not different pictures: one subject gave ten
    // near-identical frames on the same ledge, another six on the same step.
    // Run in full it read as a proof sheet someone forgot to edit. So each run
    // of near-identical frames is down to its best one, and what survives is
    // the frames that differ — a pose, a location, a black-and-white pass.
    //
    // Eighteen of forty-six. The rest are still built and still on the CDN;
    // they are simply not shown, so restoring one is a line here.
    media: photo(
      "grad-hepner",       // Hepner Hall, black and white — the cover
      "grad-champagne",    // two graduates, champagne on the lawn
      "coast-portrait",    // black and white, on the rocks
      "bball-1a7a5519",    // seated on the steps, red stole
      "grad-1a7a0419",     // standing on the lawn
      "grad-1a7a0597",     // Hepner Hall in colour
      "grad-1a7a4914",     // against the brick wall, cap in hand
      "grad-1a7a4937",     // seated on the steps, cap in hand
      "grad-1a7a5230",     // the arcade, standing
      "grad-1a7a5265",     // walking, the garden
      "grad-1a7a5289",     // the bench, with flowers
      "grad-1a7a5510",     // seated on the steps
      "grad-1a7a5600"      // seated on the steps, leaning back
    ),
  },

  {
    slug: "softball",
    title: "Colors",
    client: "sdsu-athletics",
    subject: "Aztec Softball",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "softball-colors",
    media: video("softball-colors"),
  },

  {
    slug: "track-field",
    title: "Track & Field",
    client: "sdsu-athletics",
    subject: "Aztec Athletics",
    year: 2025,
    kind: "video",
    role: DIRECTOR,
    cover: "track-media-day",
    media: [
      ...video("track-media-day", "track-25"),
      // A media-day portrait, in the kit the film above is shooting.
      ...photo("locker-syd"),
    ],
  },

  {
    slug: "axo",
    title: "Alpha Chi Omega",
    client: "also",
    subject: "Recap",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "axo-formal",
    media: video("axo-formal"),
  },

  {
    slug: "food-drive",
    title: "Food Drive",
    client: "also",
    subject: "Hoover High School",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    cover: "food-drive",
    media: video("food-drive"),
  },

  {
    slug: "aztec-stills",
    title: "Aztec Basketball",
    client: "sdsu-basketball",
    subject: "Stills",
    year: 2026,
    kind: "photo",
    role: PHOTOGRAPHER,
    cover: "aztec-hood",
    // Named one at a time rather than taken off the `bball` folder wholesale.
    // The folder was a mixed best-of, not a shoot: it also held the Jaelan
    // Phillips camp, a graduation portrait, the studio session and a track
    // media-day frame, all of which now sit with their own shoots.
    media: photo(
      "aztec-hood",
      "aztec-profile",
      "game-night",
      "camp-ball",
      "bball-1a7a3861",
      "bball-1a7a4067",
      "locker-1a7a5461-2",
      "locker-1a7a5476"
    ),
  },

  {
    slug: "juun",
    title: "JUUN",
    client: "also",
    subject: "Brand",
    year: 2026,
    kind: "photo",
    role: PHOTOGRAPHER,
    cover: "juun-court",
    media: photo("juun-court", "juun-can"),
  },

  {
    slug: "35mm",
    title: "35mm",
    client: "also",
    subject: "Scans",
    year: 2026,
    kind: "photo",
    role: PHOTOGRAPHER,
    cover: "film-tunnel",
    media: photo(
      "film-tunnel",
      "locker-000000010003-3",
      "locker-000000010022-3"
    ),
  },

  {
    slug: "studio",
    title: "Studio",
    client: "also",
    subject: "Portraits",
    year: 2026,
    kind: "photo",
    role: PHOTOGRAPHER,
    // Two setups from one session — the black-and-white with the ball, and
    // the colour frame on the olive backdrop. They were filed under Aztec
    // basketball, which is neither the sport nor the shoot.
    cover: "studio-football",
    media: photo("studio-football", "bball-1a7a8575"),
  },

  {
    slug: "weight-room",
    title: "Weight Room",
    client: "sdsu-basketball",
    subject: "Aztec Basketball",
    year: 2026,
    kind: "photo",
    role: PHOTOGRAPHER,
    cover: "weights-plate",
    media: photo("weights-plate", "weights-rope"),
  },

  {
    slug: "color-grades",
    title: "Color Grades",
    client: "also",
    subject: "Reel",
    year: 2026,
    kind: "video",
    role: "Colorist",
    cover: "color-grades",
    media: video("color-grades"),
  },

  {
    slug: "dumps",
    title: "Jazz",
    client: "also",
    subject: "Personal",
    year: 2026,
    kind: "video",
    role: DIRECTOR,
    // Two personal dumps came in (dumppersoo.mov, jazzdump.mov), cut from the
    // same photos in the same order, so side by side they read as one film
    // twice. Armando: "jazz video is repeated". Only his jazz cut stays.
    cover: "jazz-dump",
    media: video("jazz-dump"),
  },
];

export const projectBySlug = (slug: string) =>
  projects.find((p) => p.slug === slug);

/** A still's URL and true shape, straight off the generated manifest. */
export const photoSources = (slug: string, w = 1600) => ({
  src: imageUrl(`mando/${slug}`, w),
  ratio: PHOTO_MANIFEST[slug] ?? "4:5",
});

/**
 * What the mosaic needs to draw one tile: the still, the loop that replaces it
 * under the cursor, and the shape to reserve for both. A photo project has no
 * loop, which is what makes the mosaic read as a mix of moving and still.
 */
export function tile(project: Project): {
  poster: string;
  preview?: string;
  ratio: Ratio | PhotoRatio;
} {
  const entry = project.media.find((m) => m.slug === project.cover);
  if (!entry) {
    throw new Error(`${project.slug}: cover "${project.cover}" is not in media`);
  }

  if (entry.kind === "video") {
    const clip = clipBySlug(entry.slug);
    const { poster, preview } = clipSources(clip);
    return { poster, preview, ratio: clip.ratio };
  }

  const { src, ratio } = photoSources(entry.slug, 1200);
  return { poster: src, ratio };
}

