import { filmUrl, imageUrl, previewUrl, streamUrl } from "@/lib/media";
import type { Shape } from "@/lib/ratio";

/**
 * Every moving piece the site can show, as an asset rather than as a page.
 *
 * This used to be lib/films.ts, where each record also carried the title, the
 * year and the column span it took on the index — because a film *was* an entry
 * on the index. Projects changed that: a piece is now something a project
 * shows, and it is the project that has a title, a year and a place in the
 * mosaic. What is left here is what is true of the file itself — its shape, and
 * where its bytes are.
 *
 * `ratio` is the clip's real shape as delivered by scripts/transcode.sh, which
 * caps the long edge and leaves the aspect alone. The masters run 16:9, 4:3,
 * 1:1, 4:5 and 9:16, and a couple ship their framing pillarboxed inside a wider
 * export — the transcode crops those back, so what is declared here is what
 * actually arrives.
 */

/** A clip's exact shape, "width:height" (see lib/ratio.ts). */
export type Ratio = Shape;

export type Clip = {
  slug: string;
  /** The line under it on a project page. */
  title: string;
  ratio: Ratio;
  posterId: string;
  filmId: string;
  previewId?: string;
  /**
   * A relative Cloudinary crop for a master with black bars baked into its
   * frame, so the picture is delivered without them. `ratio` is then the shape
   * of what is left. Applied alike to film, preview and poster.
   */
  crop?: string;
};

/** Shorthand: everything transcoded by this build lands at `mando/<slug>`. */
const clip = (slug: string, title: string, ratio: Ratio): Clip => ({
  slug,
  title,
  ratio,
  posterId: `mando/${slug}-poster`,
  filmId: `mando/${slug}`,
  previewId: `mando/${slug}-preview`,
});

/**
 * Give a clip a crop and the shape left after it. The four below were measured
 * with ffmpeg cropdetect on the delivered files (Nov 2026): their pictures sit
 * inside black bars, and the crop removes the bars at delivery so the frame
 * is shown whole at its real shape.
 */
const cropped = (c: Clip, crop: string, ratio: Ratio): Clip => ({ ...c, crop, ratio });

/**
 * Pin a re-uploaded clip to the versions Cloudinary gave its files. A
 * re-upload keeps the same address, and a browser that already watched the old
 * file can keep serving it from its own cache; a version in the address makes
 * it a new address.
 */
const fresh = (c: Clip, v: { film: number; preview: number; poster: number }): Clip => ({
  ...c,
  filmId: `v${v.film}/${c.filmId}`,
  previewId: c.previewId && `v${v.preview}/${c.previewId}`,
  posterId: `v${v.poster}/${c.posterId}`,
});

/** The eleven NCAA golf postcards, and the eight from practice. */
const postcards = (
  entries: [slug: string, title: string][],
  ratio: Ratio = "4:3"
) => entries.map(([slug, title]) => clip(slug, title, ratio));

export const clips: Clip[] = [
  // The full-screen opener on the index. It is not a project and never appears
  // in the wall — it is here because this is where a moving piece's ids live.
  clip("intro-hero", "Intro", "4:3"),

  // Reels
  clip("reel-2026", "Reel", "16:9"),

  // Miles Byrd
  clip("miles-byrd-doc-trailer", "Beyond the Jersey — Trailer", "4:3"),
  clip("byrd-spotlight", "Spotlight", "1:1"),
  clip("byrd-steal-and-one", "Steal and One", "9:16"),
  clip("byrd-intro-clip", "Starting Lineup", "16:9"),

  // Aztec basketball — the season
  clip("season-trailer-2526", "Season Trailer, '25–26", "4:3"),
  // A 1424×1072 picture pillarboxed inside 1920×1080 (cropdetect, Nov 2026).
  cropped(clip("season-trailer-2425", "Season Trailer, '24–25", "16:9"), "c_crop,w_0.7417,h_0.9926,g_center", "89:67"),
  cropped(clip("its-just-basketball", "It's Just Basketball", "4:3"), "c_crop,w_0.75,h_1.0,g_center", "1:1"),
  clip("march-madness", "March Madness", "4:5"),
  clip("nevada-shootaround", "Nevada Shootaround", "9:16"),
  clip("intro-looks", "Intros", "16:9"),

  // Aztec basketball — practice
  clip("practice-727", "Practice, 7/27", "9:16"),
  clip("practice-sept-2", "Practice, 9/2", "9:16"),
  ...postcards([
    ["practice-postcard-1", "The Jam Center"],
    ["practice-postcard-2", "Center Court"],
    ["practice-postcard-3", "Scrimmage"],
    ["practice-postcard-4", "We Will Win"],
    ["practice-postcard-5", "Shooting"],
    ["practice-postcard-6", "Drills"],
    ["practice-postcard-7", "The Line"],
    ["practice-postcard-8", "Full Court"],
  ]),

  // Schedule release, and the three breakdowns cut from its making
  clip("schedule-release", "Schedule Release", "4:3"),
  clip("schedule-release-blender", "The Court, in Blender", "4:3"),
  clip("schedule-release-fusion", "The Dates, in Fusion", "4:3"),
  clip("schedule-release-timeline", "The Timeline", "4:3"),

  // The football game, and its edit
  clip("football-game", "At the Football Game", "4:3"),
  clip("football-game-timeline", "The Timeline", "9:16"),

  clip("blackout-trailer", "Blackout at Viejas", "4:5"),
  clip("day-at-the-races", "Day at the Races", "4:3"),
  clip("practice-new-person", "New Person, Same Old Mistakes", "1:1"),
  clip("volleyball-2026", "Intro", "4:3"),
  clip("soccer-media-day", "Media Day", "4:3"),

  // Redken, the All Soft glambot shoot. All 4:3 as delivered except Betsy's,
  // a square that transcode.sh cuts out of its pillarbox.
  clip("redken-maneater", "Maneater", "4:3"),
  clip("redken-looks", "Looks", "4:3"),
  clip("redken-betsy", "Betsy Moulthrop", "1:1"),
  clip("redken-bw", "Black and White", "4:3"),
  clip("redken-bts", "Workflow", "4:3"),

  // November drop
  // December drop. The Maryland recap ships letterboxed and is cut back to
  // 16:9 in transcode.sh; the rest are delivered at the shape declared.
  clip("maryland-pregame", "Pregame", "4:3"),
  // As he exported it: full 4:3 for the opening, letterboxed after. Not cut.
  // Re-uploaded Dec 2026 (it had been cut to 16:9), so pinned to the new files.
  fresh(clip("maryland-recap", "Recap", "4:3"), { film: 1796172404, preview: 1796172353, poster: 1796172351 }),
  cropped(clip("players-era-teaser", "Teaser", "4:3"), "c_crop,w_0.9,h_1.0,g_center", "6:5"),
  clip("players-era", "Players Era", "4:3"),
  clip("usc-cine", "Game Cine", "9:16"),
  clip("gladden", "Gladden", "4:3"),
  // Cloudinary reads relative crops to two decimals: this delivers 1688×1440.
  cropped(clip("nm-state-pregame", "Pregame", "4:3"), "c_crop,w_0.88,h_1.0,g_center", "211:180"),
  clip("long-beach-pregame", "Pregame", "4:3"),
  clip("complex-deliverable", "Complex", "4:3"),
  // Behind the scenes, for the journal on /bts. Not projects.
  clip("bts-chill", "ComplexCon, on the road", "4:3"),
  clip("studio-day", "Studio day, Nov 17", "4:3"),

  clip("kendra-scott-gameday", "Gameday", "9:16"),
  clip("cash-app-bait-house", "Lightning Lake Bait House", "4:3"),
  clip("pregame-game-one", "Pregame", "4:3"),
  clip("pregame-bill-walton", "Pregame", "4:3"),

  // Offseason
  clip("offszn-wk1", "Week One", "16:9"),
  // A 1384×1036 picture at 76,442 inside 1536×1920 (cropdetect over the whole
  // film). Cloudinary reads relative crops to two decimals, so these are the
  // two-decimal values that land on the picture's edges (checked: 1382×1036,
  // no black). The same box crops the smaller preview loop exactly too.
  cropped(clip("offszn-recap", "Recap", "4:5"), "c_crop,x_0.05,y_0.23,w_0.9,h_0.54", "4:3"),
  clip("offszn-vhs", "VHS", "4:3"),

  // NCAA golf championships
  ...postcards([
    ["golf-natty", "National Champion"],
    ["golf-team", "The Embrace"],
    ["golf-drives", "Drives"],
    ["golf-vhs", "VHS"],
    ["golf-putts", "Putts"],
    ["golf-still-1", "NCAA Championships"],
    ["golf-still-2", "The Field"],
    ["golf-still-3", "Course Flags"],
    ["golf-still-4", "Championship Flag"],
    ["golf-box", "Tee Marker"],
    ["golf-board", "Leaderboard"],
  ]),

  // Strictly Run Club
  clip("strictly-finale", "Finale", "4:3"),
  clip("strictly-week-7", "Week Seven", "16:9"),
  clip("strictly-fall-recap", "Fall '25 Recap", "9:16"),

  // Everything else, one or two to a project
  clip("carnell-tate", "Carnell Tate", "9:16"),
  clip("cam-ward", "QB Academy", "4:3"),
  clip("west-coast-final", "World Cup Final", "16:9"),
  clip("trell-mic-up", "Mic'd Up", "9:16"),
  clip("elzie-20", "Twenty Points", "9:16"),
  clip("elzie-dump", "Highlights", "4:5"),
  clip("ghost-town", "Ghost Town", "4:3"),
  clip("track-25", "Portraits", "4:5"),
  clip("track-media-day", "Media Day", "4:3"),
  clip("volleyball-media-day", "Media Day", "9:16"),
  clip("softball-colors", "Colors", "1:1"),
  clip("tae-dunk", "The Dunk", "9:16"),
  clip("chase-trailer", "Trailer", "9:16"),
  clip("food-drive", "Food Drive", "16:9"),
  clip("suit-state", "Suit State", "9:16"),
  clip("axo-formal", "Recap", "16:9"),
  clip("color-grades", "Grades", "4:5"),
  clip("perso-dump", "Friends", "4:5"),
  clip("jazz-dump", "Jazz", "4:5"),

  // Kept from the build before the 2026 drop at his request, so it still
  // carries its original Cloudinary ids rather than a `mando/` slug.
  {
    slug: "san-jose-state-recap",
    title: "San Jose State Recap",
    ratio: "16:9",
    posterId: "Basketball-15-poster_t0jacv",
    filmId: "Basketball-15_1080p-cld_kt3fav",
    previewId: "Basketball-15-preview_md5hcj",
  },
];

const bySlug = new Map(clips.map((c) => [c.slug, c]));

export function clipBySlug(slug: string): Clip {
  const found = bySlug.get(slug);
  // A project naming a clip that does not exist is an authoring mistake, and a
  // silent undefined would surface as a blank tile halfway down the mosaic.
  if (!found) throw new Error(`Unknown clip: ${slug}`);
  return found;
}

/**
 * Films that need more than 10 Mbps at the highest quality (measured Dec 2026,
 * up to 29 for bts-chill), too much to play through on a phone.
 */
const HEAVY = new Set([
  "bts-chill",
  "studio-day",
  "perso-dump",
  "players-era-teaser",
  "chase-trailer",
  "march-madness",
  "jazz-dump",
  "strictly-week-7",
  "cash-app-bait-house",
  "blackout-trailer",
]);

/** Resolved URLs for a clip. */
export const clipSources = (c: Clip) => ({
  poster: imageUrl(c.posterId, 1600, c.crop),
  src: filmUrl(c.filmId, c.crop, HEAVY.has(c.slug)),
  preview: c.previewId ? previewUrl(c.previewId, c.crop) : undefined,
  stream: streamUrl(c.filmId, c.crop),
});

