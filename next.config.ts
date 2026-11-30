import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Lockfiles sit above this folder in iCloud Drive, so Turbopack otherwise
  // guesses the home directory as the workspace root and fails to resolve deps.
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    // Cloudinary already does the job Next's optimizer would do: lib/media.ts
    // requests f_auto,q_auto at a capped width, so every URL is format- and
    // size-negotiated before it leaves the CDN. Running it through the Next
    // optimizer as well re-encodes an already-optimal file, adds a hop, and
    // bills for it. Serve what Cloudinary returns.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async redirects() {
    // /work is a project page again, so the blanket /work/:slug -> /video
    // redirect from the last rebrand is gone. What replaces it is a map from
    // every film that used to have a detail page of its own to the project
    // that now contains it — a film is no longer a page, but the URL it had
    // should still land on the work.
    const filmToProject: Record<string, string> = {
      "miles-byrd-doc-trailer": "miles-byrd",
      "byrd-steal-and-one": "miles-byrd",
      "byrd-intro-clip": "miles-byrd",
      "ncaa-golf-postcards": "ncaa-golf",
      "carnell-tate": "carnell-tate",
      "west-coast-final": "world-cup-final",
      "trell-mic-up": "trell",
      "cam-ward": "cam-ward",
      "elzie-20": "elzie",
      "strictly-finale": "strictly-run-club",
      "strictly-fall-recap": "strictly-run-club",
      "practice-727": "aztec-practice",
      "ghost-town": "ghost-town",
      "softball-colors": "softball",
      "tae-dunk": "tae",
      "track-25": "track-field",
      "nevada-shootaround": "aztec-season",
      "march-madness": "aztec-season",
      "san-jose-state-recap": "aztec-season",
      "color-grades": "color-grades",
      reel: "reel",
    };

    return [
      // Press became About in the minimal redesign.
      { source: "/press", destination: "/about", permanent: true },
      // Photo sets are no longer pages of their own: every photograph is in
      // Work's photo section. The showreel moved to Home; Bill Walton left.
      ...["tecs-on-film", "nascar", "jaelan-phillips", "matthew-stafford", "graduation", "aztec-stills", "juun", "35mm", "studio", "weight-room"].map(
        (slug) => ({ source: `/work/${slug}`, destination: "/work?client=photo", permanent: false })
      ),
      { source: "/work/reel", destination: "/", permanent: false },
      { source: "/work/bill-walton-classic", destination: "/work", permanent: false },
      // The second personal dump is gone; its old address lands on the one that stayed.
      { source: "/work/jazz-dump", destination: "/work/dumps", permanent: false },
      ...Object.entries(filmToProject).map(([film, project]) => ({
        source: `/video/${film}`,
        destination: `/work/${project}`,
        permanent: true,
      })),
      // Anything else that used to be a film detail page lands on the work.
      { source: "/video/:slug", destination: "/work", permanent: true },
      // The desert rebuild folded the piece-by-piece pages into Work, the
      // "me" page into the BTS journal, and contact into the footer that sits
      // under every page. Old links still land somewhere that has what they
      // pointed at.
      { source: "/video", destination: "/work", permanent: true },
      { source: "/photo", destination: "/work", permanent: true },
      { source: "/me", destination: "/bts", permanent: true },
      { source: "/socials", destination: "/contact", permanent: true },
    ];
  },
};

export default nextConfig;
