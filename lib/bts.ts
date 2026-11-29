/**
 * The BTS journal: him at work, in four rooms.
 *
 * Armando asked for "more photography, with different image sizes … almost
 * like a visual journal of my work." The sizes come from the photographs
 * themselves: each frame is shown at the exact shape it was shot, in plain
 * columns, so a vertical stands beside a landscape as it is.
 *
 * Captions are facts that can be read off the frame (an event, a place, what
 * is written on a slate) or nothing. Anything more is his to write.
 */

export type JournalItem = {
  kind: "photo" | "video";
  slug: string;
  alt: string;
  caption?: string;
};

export type JournalChapter = {
  id: string;
  title: string;
  items: JournalItem[];
};

const p = (slug: string, alt: string, caption?: string): JournalItem => ({ kind: "photo", slug, alt, caption });

const v = (slug: string, alt: string, caption?: string): JournalItem => ({ kind: "video", slug, alt, caption });

export const journal: JournalChapter[] = [
  {
    id: "gym",
    title: "The gym",
    items: [
      p("bts-about-24", "Players walk a red-lit tunnel under a sign reading The Road Starts Here"),
      p("bts-000000010031", "Aztec players huddle with fists raised, shot on film"),
      p("bts-about-1", "Crouched with a camera on the NBA logo at center court"),
      p("bts-about-23", "A whole crew lined up at center court on a March Madness floor", "March Madness"),
      p("bts-000000010033", "The team mobs a coach in the locker room, shot on film"),
      p("bts-img-5011", "Walking across the empty San Diego State practice gym"),
      p("bts-about-3", "Photographing a player in a number 40 jersey"),
      p("bts-000000010013-4", "Two people in front of the SDSU basketball wall"),
      p("bts-about-28", "Two camera operators courtside, black and white"),
    ],
  },
  {
    id: "road",
    title: "The road",
    items: [
      p("bts-000000010022-3", "Three friends in front of the ComplexCon wall, black and white", "ComplexCon 2026"),
      v("bts-chill", "Fisheye footage from a hotel room and the ComplexCon floor", "ComplexCon 2026"),
      p("bts-000000010019-4-2", "Two people in front of the Lightning Lake Bait House", "Lightning Lake Bait House, for Cash App"),
      p("bts-img-0352-2", "A mirror selfie through a fisheye lens"),
      p("bts-img-7120-5", "A stock car in the pits", "NASCAR San Diego"),
      p("bts-1a7a3701", "A pit crew and press gathered by a car, black and white", "NASCAR San Diego"),
      p("bts-000000010020-2", "Standing on a dark racetrack at night"),
      p("bts-img-6313", "Team flags flying over a golf course", "NCAA Golf Championships"),
      p("bts-img-6489-2", "A selfie beside the NCAA letters on a golf course", "NCAA Golf Championships"),
      p("bts-img-6364", "A cinema camera and monitor set up under an NCAA screen", "NCAA Golf Championships"),
      p("bts-about-21", "On the cliffs above the ocean with a player"),
      p("bts-about-30", "A lit field at night"),
    ],
  },
  {
    id: "studio",
    title: "The studio",
    items: [
      v("studio-day", "A studio day: crew, lights and a camera on a portrait set", "Studio day, Nov 17"),
      p("bts-mando444", "Setting up a camera in a basketball-themed studio set"),
      p("bts-img-9680", "A player and a director on a dark set beside a red ladder"),
      p("bts-img-9690-3", "Directing a player on a black backdrop"),
      p("bts-img-2453", "A silhouette in headphones against studio shelving, black and white"),
      p("bts-000000010033-2", "Two crew members beside a studio camera, shot on film"),
      p("bts-img-9698", "A rigged cinema camera with a long zoom lens"),
      p("bts-about-2", "A player seated on a studio riser, with the photographer beside him"),
      p("bts-about-20", "A subject on a dark studio backdrop, a camera operator to the side"),
      p("bts-about-33", "A player on a white backdrop under studio lights"),
      p("bts-about-31", "Three people with a lacrosse stick in front of a backdrop"),
      p("bts-img-9686", "A camera body, laptop and cables laid out on a table"),
      p("bts-about-25", "A night shoot with a player under a single light"),
      p("bts-about-35", "A team gathered on a white backdrop between setups"),
    ],
  },
  {
    id: "desk",
    title: "The desk",
    items: [
      p("bts-img-8812", "A slate: Moving Through It, director Alexis Longe, camera Armando Aguilar", "Moving Through It, 10.16.26"),
      p("bts-000000010011-2", "At a laptop in a red-lit room, shot on film"),
      p("bts-img-4739", "His editing desk at night, two monitors lit"),
      p("bts-img-5189", "An edit timeline full of colored clips on a monitor"),
    ],
  },
];
