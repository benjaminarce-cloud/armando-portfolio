/**
 * The BTS journal: him at work, in four rooms.
 *
 * Armando asked for "more photography, with different image sizes and
 * unconventional placements, almost like a visual journal of my work." So an
 * item carries a size, which sets how many columns it takes, and a depth,
 * which sets how fast it drifts against the scroll — three layers, so the page
 * reads as prints scattered on a table rather than a grid.
 *
 * Captions are facts that can be read off the frame (an event, a place, what
 * is written on a slate) or nothing. Anything more is his to write.
 */

export type JournalItem = {
  kind: "photo" | "video";
  slug: string;
  alt: string;
  caption?: string;
  /** s ≈ 3 columns, m ≈ 4–5, l ≈ 7, of twelve. */
  size: "s" | "m" | "l";
  /** 0 drifts least, 2 most. */
  depth: 0 | 1 | 2;
};

export type JournalChapter = {
  id: string;
  title: string;
  items: JournalItem[];
};

const p = (
  slug: string,
  size: JournalItem["size"],
  depth: JournalItem["depth"],
  alt: string,
  caption?: string
): JournalItem => ({ kind: "photo", slug, size, depth, alt, caption });

const v = (
  slug: string,
  size: JournalItem["size"],
  depth: JournalItem["depth"],
  alt: string,
  caption?: string
): JournalItem => ({ kind: "video", slug, size, depth, alt, caption });

export const journal: JournalChapter[] = [
  {
    id: "gym",
    title: "The gym",
    items: [
      p("bts-about-24", "l", 0, "Players walk a red-lit tunnel under a sign reading The Road Starts Here"),
      p("bts-000000010031", "m", 2, "Aztec players huddle with fists raised, shot on film"),
      p("bts-about-1", "s", 1, "Crouched with a camera on the NBA logo at center court"),
      p("bts-about-23", "l", 1, "A whole crew lined up at center court on a March Madness floor", "March Madness"),
      p("bts-000000010033", "s", 2, "The team mobs a coach in the locker room, shot on film"),
      p("bts-img-5011", "m", 0, "Walking across the empty San Diego State practice gym"),
      p("bts-about-3", "s", 2, "Photographing a player in a number 40 jersey"),
      p("bts-000000010013-4", "m", 1, "Two people in front of the SDSU basketball wall"),
      p("bts-about-28", "s", 0, "Two camera operators courtside, black and white"),
    ],
  },
  {
    id: "road",
    title: "The road",
    items: [
      p("bts-000000010022-3", "l", 1, "Three friends in front of the ComplexCon wall, black and white", "ComplexCon 2026"),
      v("bts-chill", "m", 0, "Fisheye footage from a hotel room and the ComplexCon floor", "ComplexCon 2026"),
      p("bts-000000010019-4-2", "s", 2, "Two people in front of the Lightning Lake Bait House", "Lightning Lake Bait House, for Cash App"),
      p("bts-img-0352-2", "s", 1, "A mirror selfie through a fisheye lens"),
      p("bts-img-7120-5", "m", 2, "A stock car in the pits", "NASCAR San Diego"),
      p("bts-1a7a3701", "s", 0, "A pit crew and press gathered by a car, black and white", "NASCAR San Diego"),
      p("bts-000000010020-2", "m", 1, "Standing on a dark racetrack at night"),
      p("bts-img-6313", "s", 2, "Team flags flying over a golf course", "NCAA Golf Championships"),
      p("bts-img-6489-2", "s", 0, "A selfie beside the NCAA letters on a golf course", "NCAA Golf Championships"),
      p("bts-img-6364", "m", 1, "A cinema camera and monitor set up under an NCAA screen", "NCAA Golf Championships"),
      p("bts-about-21", "s", 2, "On the cliffs above the ocean with a player"),
      p("bts-about-30", "s", 0, "A lit field at night"),
    ],
  },
  {
    id: "studio",
    title: "The studio",
    items: [
      v("studio-day", "l", 0, "A studio day: crew, lights and a camera on a portrait set", "Studio day, Nov 17"),
      p("bts-mando444", "m", 2, "Setting up a camera in a basketball-themed studio set"),
      p("bts-img-9680", "m", 1, "A player and a director on a dark set beside a red ladder"),
      p("bts-img-9690-3", "s", 2, "Directing a player on a black backdrop"),
      p("bts-img-2453", "s", 0, "A silhouette in headphones against studio shelving, black and white"),
      p("bts-000000010033-2", "m", 1, "Two crew members beside a studio camera, shot on film"),
      p("bts-img-9698", "s", 2, "A rigged cinema camera with a long zoom lens"),
      p("bts-about-2", "s", 0, "A player seated on a studio riser, with the photographer beside him"),
      p("bts-about-20", "s", 1, "A subject on a dark studio backdrop, a camera operator to the side"),
      p("bts-about-33", "m", 2, "A player on a white backdrop under studio lights"),
      p("bts-about-31", "s", 0, "Three people with a lacrosse stick in front of a backdrop"),
      p("bts-img-9686", "s", 1, "A camera body, laptop and cables laid out on a table"),
      p("bts-about-25", "s", 2, "A night shoot with a player under a single light"),
      p("bts-about-35", "s", 0, "A team gathered on a white backdrop between setups"),
    ],
  },
  {
    id: "desk",
    title: "The desk",
    items: [
      p("bts-img-8812", "s", 2, "A slate: Moving Through It, director Alexis Longe, camera Armando Aguilar", "Moving Through It, 10.16.26"),
      p("bts-000000010011-2", "l", 0, "At a laptop in a red-lit room, shot on film"),
      p("bts-img-4739", "m", 1, "His editing desk at night, two monitors lit"),
      p("bts-img-5189", "m", 2, "An edit timeline full of colored clips on a monitor"),
    ],
  },
];
