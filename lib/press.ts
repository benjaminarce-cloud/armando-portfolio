/**
 * The Daily Aztec's feature on him, Nov. 24, 2026.
 *
 * Everything in his voice here is a quote the paper printed, word for word
 * (lib/content.test.ts holds the list and checks it). The climb is the
 * article's own facts in plain words — reported, not embellished. The two
 * other people the article quotes are not quoted here: their words are theirs,
 * and a paraphrase would put new ones in their mouths.
 */

export const article = {
  outlet: "The Daily Aztec",
  section: "Arts & Culture",
  date: "2026-11-24",
  dateLabel: "Nov. 24, 2026",
  headline:
    "SDSU fourth-year student builds a career through his camera before graduating",
  dek: "After switching majors, Armando Aguilar turned campus athletics work into opportunity, offering a look at students weighing career security against personal fulfillment",
  byline: "Anasofia Navarro",
  href: "https://thedailyaztec.com/130086/artsandculture/sdsu-fourth-year-student-builds-a-career-through-his-camera-before-graduating/",
  /** The article's one photo is his own: the desk, two monitors, the camera. */
  photo: "bts-img-4739",
  photoAlt: "His editing desk at night, two monitors lit",
};

/** `about` says what the quote is about. It never speaks for him. */
export const quotes: { text: string; about: string }[] = [
  { text: "Majoring in accounting was always a safety net.", about: "On where he started" },
  { text: "I was definitely scared when I decided to change majors.", about: "On switching to film" },
  { text: "It’s always a climb. There’s a lot of repetition involved.", about: "On the work" },
  { text: "Being an immigrant adds another layer to it.", about: "On the path" },
];

/** The one real sequence on the site, so the one thing that is numbered. */
export const climb: { when: string; what: string }[] = [
  {
    when: "Mexicali",
    what: "Born in Baja California. Moved between cities as a child, and went to school in the United States from middle school on.",
  },
  {
    when: "Junior year",
    what: "Bought his first camera and started filming his high school’s football team.",
  },
  {
    when: "August 2023",
    what: "Enrolled at San Diego State as an accounting major, and started interning with men’s basketball.",
  },
  {
    when: "The switch",
    what: "Changed his major to film and was admitted to SDSU’s School of Theatre, Television and Film.",
  },
  {
    when: "Six months in",
    what: "Lead video editor and assistant content strategist for the athletics media team.",
  },
  {
    when: "21",
    what: "Freelancing under his own name, with video ads for Cash App and Kendra Scott.",
  },
  { when: "Now", what: "Finishing a short film for his thesis." },
];
