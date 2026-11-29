# Mando: TWM

Redesign of the desert build, on the `TWM` branch. Written 2026-11-29. The `desert`
branch stays as it is.

## Why

The desert build works, but next to [thiswasmajor.com](https://thiswasmajor.com) it reads
as cheap and templated, and its opener reads as animated rather than cinematic. This is a
paid product from a front-end agency, so it has to look like one.

The client prefers TWM's fonts. Some videos were being cut off.

## What we learned from TWM

Inspected live on 2026-11-29.

- **Platform:** Framer, with Lenis smooth scroll and hls.js streaming.
- **Fonts:**
  - **Humane** (Pangram Pangram) for oversized uppercase labels, around 176–224px.
  - **Host Grotesk** for everything else: nav 16px, tags 14px, slight negative tracking.
  - **Fragment Mono** for tiny details.
- **Color:** pure black `#000`, one cool white `#E5F4FF`, one accent (electric blue).
- **Home:** a full-screen featured reel, one piece at a time:
  - footage full-bleed
  - client name huge in the center, project title left, year right
  - progress bars along the bottom
  - a quiet nav row whose items carry counts in brackets ("Featured Work [8]")
- **Portfolio:** a strict list. Each row has a number, a large media frame, the client in
  Humane, the title in the accent, category and service tags, and the year. A
  view/search/filter bar sits at the foot.
- **Why it reads as expensive:** one idea per screen, one display face, consistent spacing,
  and nothing decorative.

## Goals

- The TWM register: black, white, one oxblood/cherry accent, Humane-style display, Host
  Grotesk, Fragment Mono.
- **Home:**
  - A full-screen Top 5, in this order:
    1. Cash App
    2. Beyond the Jersey (Miles Byrd) doc trailer
    3. World Cup Final, New York City
    4. NCAA Golf Championships postcards
    5. March Madness
  - Below it, the client list, with NCAA replacing Blenders.
- **Nothing is ever cropped:**
  - Every clip and still renders at its true shape.
  - Clips with black bars baked in are cropped at delivery to their real picture.
- A restrained opener: the 000→100 count and MANDO, no crawling creatures.
- Work, project, BTS and Press pages rebuilt in the same system.

## Non-goals

- A CMS.
- New content.
- Changes to the media pipeline beyond delivery-time crops and exact photo shapes.

## Anti-goals

- Anything that reads as a template:
  - tilted photos, tape, tickers
  - serif "voice" quotes
  - grain overlays
  - fade-up on every section
  - tracked mono caps on every label
- Cropping someone's frame to fill a box.
- SDSU's crimson. The red is warmer and browner.

## Decisions

**Color**

| Token | Hex | Use |
| --- | --- | --- |
| ink | `#000000` | every background |
| paper | `#F3F1EE` | type, marks |
| mute | `#8F8B86` | secondary text (passes 4.5:1 on black) |
| line | `rgb(243 241 238 / 0.14)` | rules |
| oxblood | `#5B1015` | fills: progress-bar track, active chip background |
| cherry | `#A8322D` | the accent: active progress, project titles, hovers |

**Type**

- Display is **Humane**. It needs a web license, about $30 at Pangram Pangram; the agency
  buys it. Until the files are in `app/fonts/`, **League Gothic** at its narrowest width
  stands in. Swapping is one line in `app/layout.tsx`.
- Body is **Host Grotesk**, with nav at 16px / -0.02em.
- Meta is **Fragment Mono** at 11–12px.

**Logo:** the MANDO wordmark in the display face, centered in the nav. A still scorpion
glyph (SVG, one color) is the mark in the opener and the favicon.

**Media shapes**

- `Clip.ratio` and the photo manifest move from fixed classes to exact `w:h` strings,
  rendered with inline `aspect-ratio`.
- `Clip.crop` is an optional relative Cloudinary crop, applied to the film, the preview and
  the poster alike:

| Clip | Crop | Ratio |
| --- | --- | --- |
| its-just-basketball | `c_crop,w_0.75,h_1.0,g_center` | 1:1 |
| players-era-teaser | `w_0.9` | 6:5 |
| nm-state-pregame | `w_0.8854` | 85:72 |
| offszn-recap | `x_0.0528,y_0.2456,w_0.9611,h_0.5756` | 4:3 |

- World Cup Final stays as delivered. It changes shape mid-film on purpose.
- The photo manifest stores exact pixel ratios, read from Cloudinary's API, so no still is
  rounded to the nearest of three shapes.

**Home Top 5**

- One slide per piece. The video sits at its own shape, contained on black and sized to fit
  the viewport, so it is never cropped.
- On each slide:
  - the big label is centered: CASH APP, BEYOND THE JERSEY, WORLD CUP, NCAA, MARCH MADNESS
  - a one-line context on the left
  - the year on the right
  - five progress bars along the bottom, cherry when active
- A slide advances when its clip ends or after 12s, whichever comes first.
- The bars are buttons, and ←/→ also move between slides. It pauses while the tab is hidden.
- A slide change crossfades, and the label rises out of a mask.
- The Top 5 slides stream adaptively from Cloudinary (`sp_auto` `.m3u8` through hls.js;
  Safari plays it natively), with mp4 as the fallback.

**Work:** a TWM list in authored order.
- Each row has a number, the media at its true shape inside a column (tall pieces narrower,
  never cropped), the client in display type, the title in cherry, tags (Film or Photo plus
  the role), and the year.
- A client filter sits at the top: All plus every client with its count.
- Previews play when near the viewport, bounded as before.

**Project page:** the same masthead language. The Breakdown renders every piece at its true
shape.

**BTS:** the four rooms as plain section heads, with photos in a three-column grid (two on
phones), each at its true shape, gutters equal. The lightbox stays. No tilt, tape or
parallax.

**Press:** PRESS in display type, then:
- the article as a plain bordered card: headline, dek, byline, photo, link
- the quotes in Host Grotesk at a large size
- the climb as a numbered list

**Opener**

- Black.
- The scorpion mark small at the center.
- MANDO in display type.
- The count, 000–100, in display type bottom right, with a cherry line along the bottom.
- It ends by sliding up.
- Scorpions, haze and dunes are removed. The count logic, the once-per-visit rule and skip
  are kept.

**Transitions:** a plain black panel replaces the dune: in from below, then up and away. The
state machine is unchanged.

**Removed:** grain, DuneLines, Ticker, HeatHaze, Scorpions (the crawling ones), the serif
face, Big Shoulders.

**Clients:** NCAA is added and holds the golf championships. Blenders folds into Also. The
order is SDSU Basketball, NFL, Cash App, Kendra Scott, NASCAR, NCAA, SDSU Athletics, Also.

## Left to the builder

- Exact sizes and spacing within the TWM register.
- How the scorpion glyph is drawn.
- Slide timing within the 12s cap.
