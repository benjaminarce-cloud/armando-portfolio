# MANDO — minimal redesign

Branch `minimal`, cut from `TWM`. Armando found the TWM build too much. The new register is
minimal and niche: type, grain and the work.

## Decided with the client

- **Home** follows supreme.com's home page, without its branding. It's one centered column:
  - MANDO
  - Armando Aguilar
  - the date, time and time zone (San Diego: `11/29/2026 05:26pm PST`)
  - a left-aligned list: work, bts, about, contact

  Behind it is just the grainy color, with no photo or video.
- **No opener.** The loading screen is removed.
- **Work:** the label "work", very small. Then the original hero film (`intro-hero`, 4:3, the
  film the first site opened on) as the showreel, with a sound on/off switch.
  Then the full work list, as it is now (filter, numbered rows, true-shape media).
- **BTS:** the label "bts" with no subtitle. One continuous masonry like his current site:
  no gaps between photos, some space at the sides, no room heads and no captions. The
  lightbox stays.
- **About:** the press content (Daily Aztec article, his quotes, the climb), plus a few of
  his images. Very minimal.
- **Contact:** the social icons centered, with the email below.
- **Colors:** grainy gray (dark) and grainy white (light), with a sun/moon toggle.
- **Moving between pages:** the page slides down into place.

## Calls made for the client (correctable)

- **Type (client's choice):** one face for everything, Saira. It's the closest free match to
  the type Armando sent: squared letters, rounded corners, a little wide. Small text is regular.
  MANDO and the names of the work are bold and wide (wdth 112), in capitals.
- **Theme:** the first visit follows the system setting. The toggle choice is remembered
  (`localStorage`, key `mando:theme`). It's applied before first paint, so there is no flash.
- **Inner pages:** a thin header with MANDO linking home, then work / bts / about / contact
  and the toggle. Home shows only the toggle, in the corner.
- **Grain:** static SVG noise baked into the page background. No animation and no overlay
  on the photos.
- **Routes:** /press redirects to /about. The big email footer goes, since Contact is its
  own page.
- **Removed:** the opener, the Top 5 reel, the clients wall, the oxblood/cherry palette and
  letter-by-letter title animations.
