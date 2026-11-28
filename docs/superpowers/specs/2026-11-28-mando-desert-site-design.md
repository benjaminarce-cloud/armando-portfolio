# Mando: the desert site

Design for the next version of Armando Aguilar's portfolio. Written 2026-11-28.

## Why

Armando sent a brief (in full at the end of this doc). In short, he wants a site that feels like
"its own little world": built around scorpions and the desert, dark and earthy with
grain, and organized by client. It should feel raw and evolving rather than polished and
corporate, with smooth transitions between sections. It also needs a BTS journal and the
Daily Aztec feature about him.

A Claude Design session turned that brief into a five-board canvas: opening, home, work,
BTS and press ([MANDO — Desert Portfolio](https://claude.ai/artifact/JeoSPfURNNykHr2aM1dM5z)).
The layout and look are right. **This version keeps that look and brings it to life**,
with the motion stack the session recommended, built in this order:

1. Tooling in Claude Code (done; see Tooling).
2. The real site with GSAP and Lenis: pages, smooth scroll, split oversized labels, a
   dune-wipe page transition, and the 0–100 loader with scorpions written in code.
3. A Rive scorpion, swapped into the slot the code scorpion leaves.
4. A heat-haze and blowing-sand shader behind the loader.

Armando reviews each stage on a Vercel preview link, not on a canvas, because the
motion is the point and a canvas can't show it.

## Goals

- Armando's brief, as the canvas already lays it out.
- **Opening:** MANDO fills with a 0–100 count while scorpions crawl, then lifts into
  the page.
- **Work, by client:** oversized labels that split into letters and lock in place while
  that client's work scrolls past. Tiles play muted loops, so the page reads like a reel.
- **BTS:** a photo journal. Mixed sizes, off-grid placement, layers drifting at
  different depths.
- **Press:** the Daily Aztec feature, presented as a clipping, with his own words from it.
- Weighted smooth scrolling and page-to-page transitions throughout.
- Adding a monthly drop stays a data edit in `lib/`. Nothing in `app/` changes.

## Non-goals

- A CMS, a blog, a store, or a Spanish version.
- Sound design.
- A 3D scorpion. If one is ever wanted, it's a separate project.

## Anti-goals

The site has failed if any of these happen, even if every feature works:

- **It looks like a template:** symmetric, polished, corporate.
- **The motion makes people wait for the work.** Caps: the loader takes at most ~4.5s and
  never runs twice in a session; a page transition takes at most ~1.2s.
- **The scroll fights the trackpad, or breaks on phones.**
- **It puts words in anyone's mouth.** Quotes come verbatim from the article. Captions are
  factual or written by Armando.
- **Video stutters** because too many clips play at once.
- **Motion is everywhere.** Most sections never animate on scroll at all, and the
  signature moments are spent in a few places.

## Constraints

- **Stack:** Next.js 16.1.1 App Router, React 19.2.3 and Tailwind 4, on Vercel, with
  Vercel Analytics kept.
- **Media:** Cloudinary only, through `lib/media.ts`. No Mux. The README's two playback
  rules still hold:
  - Previews mount only near the viewport (`components/TilePreview.tsx`).
  - `images.unoptimized` stays on.
- **Content:** content lives in `lib/`. Pages only render it.
- **Order:** new drops lead the list in `lib/projects.ts`.
- **Repo hygiene:** `DECEMBER UPDATE.zip` and its unpacked folder get gitignored like
  the earlier drops.
- **Accessibility:** under `prefers-reduced-motion`:
  - Lenis is off (native scroll).
  - The scorpions sit still.
  - Labels don't split-animate.
  - Transitions become a short fade.

  Everything works by keyboard and at 390px wide.

## Approaches

These decisions are made. Each lists the alternatives considered.

**Motion stack: the session's recommendations, as you chose.**
- GSAP 3.15 with ScrollTrigger and SplitText. The plugins are free now.
- `@gsap/react` (`useGSAP`) for cleanup.
- Lenis 1.3, driven from GSAP's ticker so ScrollTrigger and Lenis share one clock.

**Page transitions: a GSAP overlay, not the View Transitions API and not Motion.**
- An overlay that lives in the root layout covers the old page with a dune-edged sweep,
  the route changes, and the dune sweeps off the new page.
- Why not View Transitions: in Next 16 it is still an experimental flag. It also can't
  easily coordinate with Lenis's scroll reset or a shaped edge.
- Why not Motion: it would add a second animation library alongside GSAP for one effect.
- *My call.*

**Scorpions: code now, Rive later.**
- I searched Rive's community library and found no scorpion, so a ready-made one isn't
  really available.
- Rive needs a rig drawn in Rive's own editor, which can't be done from code.
- Stage 2 ships a scorpion drawn in code: legs that plant and step, a swaying tail, and
  pincers. It wanders, runs from the cursor, and scatters at 100%.
- It sits behind a small interface, so stage 3 can drop in a Rive file without touching
  anything around it.
- Whether to commission the Rive file is Armando's call (see Open).

**Shader: a plain WebGL fragment shader, not React Three Fiber, Unicorn Studio or Spline.**
- One full-screen heat-haze and sand pass is a few KB of shader.
- React Three Fiber brings three.js (~150 KB) for one quad.
- Unicorn Studio and Spline embed their own runtimes and give less control.
- React Three Fiber comes back only if a 3D scorpion is ever wanted.
- *My call.*

**Video: Cloudinary, already in place.** The index already autoplays bounded loops. Mux
would add nothing.

**UI kits (shadcn, 21st.dev):**
- Installed, as recommended, but used only for accessible behavior under our own styles.
  Examples: a dialog for the lightbox, focus trapping.
- Never for the look. Stock components would pull the site toward the template it must
  not be.

## Tooling (done)

These MCP servers are installed at local scope for this repo, so nothing is committed:

- `context7` for current GSAP, Lenis and Next docs.
- `chrome-devtools` for performance traces, layout-shift checks, screenshots and
  device emulation.
- `shadcn`.
- `21st`.

## Visual system

The canvas's system, kept, with a few generic habits trimmed (see the end of this
section).

**Color**

| Token    | Hex       | Use                                                   |
| -------- | --------- | ----------------------------------------------------- |
| night    | `#0E0A07` | loader, press band, deepest ground                    |
| ground   | `#16100B` | page background                                       |
| dune     | `#1F160F` | dune silhouettes, raised surfaces                     |
| bone     | `#EFE7DA` | headings and anything that must pop (the "minimal white") |
| sand     | `#B49A7C` | body text                                             |
| dust     | `#9C8770` | secondary text (check it holds 4.5:1 on ground)       |
| copper   | `#C77B3E` | the one accent: progress bar, hover, active nav       |
| scorpion | `#0A0604` | scorpion silhouettes                                  |
| paper    | `#D4C6AD` | the press clipping only                               |

**Type** (loaded with `next/font/google`, replacing Inter)

- **Big Shoulders Display**, 700/900: the oversized labels, the MANDO wordmark and the
  counter. Uppercase is allowed here, because the labels are the design.
- **Instrument Serif**, roman and italic: Armando's voice, meaning quotes and short lines.
- **IBM Plex Mono**, 400/500: credits, years and roles only. Not every label.

**Texture**

- Grain: one full-screen layer, stepped-jittered, from a noise tile we generate and
  commit. It's static under reduced motion.
- Images get a slight sepia and desaturation that lifts on hover.
- Dune contour lines appear in the loader and the press band.

**Layout**

- A 12-column grid with deliberate offsets: tiles start on odd columns, overlap
  vertically, and rotate a degree or two in BTS.
- Left-aligned overall, with labels pushed across by varying margins, as the canvas
  does.

**Trimmed from the canvas**

- Tracked mono caps on every label.
- `→` on every link.
- `(01)` and `Fig. 01` numbering where nothing is a sequence. Only "The climb" timeline
  is one, so only it is numbered.
- The ticker's invented "Booking 2027".

## Information architecture

| Route          | What it is                                                                 |
| -------------- | -------------------------------------------------------------------------- |
| `/`            | Home: hero, newest work, clients, press quote, BTS teaser, contact         |
| `/work`        | Work, by client                                                            |
| `/work/[slug]` | One project, whole (today's `Breakdown`, restyled)                         |
| `/bts`         | The journal                                                                |
| `/press`       | The Daily Aztec feature                                                    |

Nav: the MANDO wordmark, then Work, BTS, Press, and Contact (a link to the footer, which
is on every page).

**Retired routes**, redirected so old links still land:

- `/video` → `/work`. The existing `/video/:film` → `/work/:project` map stays.
- `/photo` → `/work`
- `/me` → `/bts`
- `/socials` → `/#contact`
- `/about` → `/press`
- `/contact` → `/#contact`

Their page code is deleted.

## Data

**Projects get a client.** Add `client` to `Project`, plus a `clients` table in `lib/`
holding each client's id, display label, factual one-liner and order. Counts on Home
and Work are derived from the data, never typed in.

**Proposed grouping**, which Armando should confirm:

| Client          | Projects                                                                                       |
| --------------- | ---------------------------------------------------------------------------------------------- |
| SDSU Basketball | the December pregames and features, game-one, bill-walton-classic, blackout, schedule-release, aztec-season, miles-byrd, trell, suit-state, aztec-practice, elzie, tae, offseason, football-game, tecs-on-film, aztec-stills, weight-room |
| NFL             | matthew-stafford, jaelan-phillips, cam-ward, carnell-tate                                       |
| Cash App        | cash-app, plus the December Complex deliverable                                                |
| Kendra Scott    | kendra-scott                                                                                   |
| NASCAR          | nascar                                                                                         |
| Blenders        | chase                                                                                          |
| SDSU Athletics  | volleyball, soccer, softball, track-field, graduation                                         |
| Also            | ncaa-golf, world-cup-final, day-at-the-races, strictly-run-club, ghost-town, axo, food-drive, juun, studio, 35mm, color-grades, dumps |

`reel` stays the hero source and isn't listed under a client.

**New-drop marker.** Add a `drop` field (for example `"2026-12"`). Tiles from the newest
drop get a small "New" mark. Nothing is hand-flagged.

**The December drop** goes through the documented workflow (unzip, transcode, posters,
clips/projects, upload). It holds:

- 12 clips: the Maryland pregame and recap, NM State, Long Beach, Gladden, the Game One
  pregame, the Players Era teaser, the Complex deliverable, CINEUSC, BTSCHILL, a studio
  day video from Nov 17, and `workkk`.
- A folder of 25 BTS/"about me" photos, one of them HEIC.

Two of those need care:

- `GAME1PRE` may duplicate the existing game-one clip. Compare the two before adding it.
- `workkk` is unidentified. Look at it before filing it anywhere.

BTSCHILL and the Nov 17 studio video go into the BTS journal as moving frames, not into
Work. The frames already pulled to `build/design-canvas/` show what most of them are.

**BTS content** comes from three sources:

- the December BTS folder
- the existing `mePhotos`
- the BTS frames the canvas used

Captions are factual (event and place) or Armando's own. None of the canvas's invented
captions survive.

## Pages

### Opening (loader)

**When it plays**
- On the first page load of a session, whichever page that is. It reveals the page that
  was asked for.
- An inline `<head>` script reads a sessionStorage flag before first paint, so returning
  visitors in the same session never see it flash.

**How it looks**
- The MANDO outline fills bottom-up with the count.
- The count runs 000–100 in large tabular figures, bottom right.
- A thin copper bar runs along the bottom.
- Dune contour lines sit behind.
- Top row: Armando's name, roles and Mexicali → San Diego, all true.

**What the count tracks.** Real loading, smoothed:
- fonts ready
- the hero poster loaded
- the hero video able to play

It has a ~1.8s floor and a ~4.5s ceiling. It never stalls visibly.

**At 100**
- The scorpions scatter off-screen.
- The loader lifts (a clip-path wipe upward) while the hero settles from a slight zoom.
- One orchestrated moment.

**Skipping.** A visible "Skip intro" button and Esc skip it.

**Under reduced motion.** The count still runs, the scorpions are still, and it ends with
a fade.

### Scorpions

- 3–5 scorpions on one canvas overlay, DPR-aware, procedurally animated:
  - an 8-leg alternating gait with 2-bone inverse kinematics and planted feet
  - a segmented tail with a lagging curl
  - pincers
- **Behaviors:** wander, flee when the cursor comes close, scatter at 100%.
- **Footer:** one small scorpion also crawls along the footer and runs from the cursor.
- **Interface:** `<Scorpions mode="wander" | "scatter" onGone={…} />`. The Rive version
  implements the same interface.
- Hidden from assistive technology.

### Home

1. **Hero**
   - The reel (`intro-hero`) as a dimmed, warm-graded background video, with its poster
     as the fallback.
   - MANDO set huge, bleeding off the bottom edge.
   - The nav.
   - No invented tagline: either Armando writes the one line, or the hero carries only
     his name and roles.
2. **Ticker** (one slightly rotated copper band): the newest drop's project names, from
   data.
3. **Newest work:** four tiles from the newest drop on the offset grid, playing loops.
4. **Clients**
   - The client labels at oversized size, alternating solid and outline, staggered
     margins, with derived counts.
   - Each links to its chapter on `/work`.
   - On desktop, hovering a label shows that client's preview loop following the cursor.
5. **Press quote:** one verbatim line from the article and a link to `/press`.
6. **BTS teaser:** five journal photos scattered, linking to `/bts`.
7. **Contact footer:** shared by every page.
   - The email in display type.
   - Socials from `lib/socials.ts`.
   - Mexicali — San Diego.
   - The footer scorpion.

### Work

**Opening.** "Work" at oversized size, plus an index of clients with derived counts,
each linking to its chapter.

**One chapter per client**, in the `clients` order:
- **The label**
  - Splits into characters that rise and settle as it arrives.
  - Then pins near the top-left while the chapter's tiles scroll under it (the "lock").
  - Unpins as the next chapter arrives.
  - Labels alternate solid and outline.
  - On phones there's no pinning: the label sits at the top of its chapter.
- **The tiles**
  - Offset 12-column placements from a small set of presets, cycled so no two chapters
    match.
  - Video tiles autoplay muted loops when near the viewport (TilePreview's bounded
    `auto` mode).
  - Photo tiles show the cover still.
  - Each opens `/work/[slug]`.
- **Rows:** a plain list of the client's projects (title, what it is, role, year) for
  scanning, linking to the same pages.
- Kendra Scott and Cash App have one or two projects each. They get the canvas's
  single-feature layout (vertical label beside one large piece) rather than an empty
  grid.

### `/work/[slug]`

Today's Breakdown, Lightbox and FilmPlayer, restyled into the new system. The layout logic
stays as it is: wide pieces at full width, verticals two-up, three-up past twenty pieces.

### BTS

- **Title:** "BTS" at oversized size, with one plain line about what the pages hold.
- **Chapters.** The canvas's four are the gym, the road, the studio and the desk. Keep
  them if the December photos still sort that way, and re-cut them if they don't.
- **Photos**
  - Mixed sizes on the 12-column grid, off-column, a degree or two of rotation, a few
    tape strips.
  - Each photo is assigned one of three depths, which drift at different speeds through
    ScrollTrigger. That parallax is the page's motion; nothing else on it moves.
  - Clicking a photo opens the Lightbox.
- The BTS videos sit in the journal as small autoplaying frames.
- **On phones:** two columns, no rotation, no parallax.

### Press

- **The clipping:** a paper-colored card with grain, rotated about 1.4°, holding:
  - The Daily Aztec masthead text
  - the section and date (Arts & Culture, Nov. 24, 2026)
  - the headline, the dek and the byline (Anasofia Navarro)
  - Armando's desk photo, which is his own
  - a link to the full article
- **Quotes**
  - Three to four short verbatim lines from the article, each under 125 characters, with
    curly quotes as published.
  - Context labels say what each quote is about. They never paraphrase the speaker.
- **"The climb":** the timeline of facts the article reports, in plain words. This is the
  one numbered sequence on the site.
- **Dropped from the canvas:** the "voices" section. It paraphrased two other people, one
  of them inaccurately.

## Motion details

- **Lenis** sits in the root layout with `autoRaf: false`, ticked by `gsap.ticker`, and
  calls `ScrollTrigger.update` on scroll. It uses native scroll on touch devices
  (Lenis's default), and it's off under reduced motion.
- **SplitText** runs after `document.fonts.ready`, using `autoSplit` so a resize re-splits
  cleanly. Lines, words and characters keep accessible text (SplitText's aria handling),
  and the split is reverted on unmount.
- **The page transition**
  - A `TransitionLink` handles internal navigation.
  - On click:
    1. The overlay sweeps in from the right with a dune-shaped leading edge, in two dune
       tones (~0.5s).
    2. `router.push`.
    3. On the new pathname, scroll is reset with `lenis.scrollTo(0, { immediate: true })`.
    4. The overlay sweeps out (~0.5s).
  - Back and forward buttons skip the cover and only uncover.
  - Under reduced motion it's a 150ms fade.
- **Hover:** images lift their grade, and labels turn copper. No hover animation on every
  card.

## Stages and what Armando sees

| Stage | Contents                                                                                       | Preview |
| ----- | ---------------------------------------------------------------------------------------------- | ------- |
| 1     | Foundation: tokens, fonts, grain, layout shell, Lenis and GSAP wiring, routes and redirects, `client` and `drop` data, December drop processed | — |
| 2     | Pages: Home, Work (split labels), project page, BTS (parallax), Press                          | yes     |
| 3     | Loader, code scorpions, dune-wipe transitions                                                  | yes     |
| 4     | Rive scorpion swap, only if commissioned (see Open)                                            | yes     |
| 5     | Heat-haze and sand shader behind the loader, with the static dune lines as fallback            | yes     |

The work happens on a `desert` branch. `main` stays live until Armando signs off.
Pushing the branch for preview deploys needs your OK each time.

## Verification, at each stage

- `npm run build` and `npm run lint` pass.
- **Chrome DevTools traces:**
  - Scroll the Work and BTS pages, looking for no long frames during scroll and CLS
    under 0.05.
  - Run the loader and a transition.
- Screenshots at 390, 768 and 1440 wide.
- A reduced-motion emulation pass.
- A keyboard-only pass (focus visible, skip intro, lightbox trap and escape).
- **Video count:** at most ~8 previews in flight on the Work page at any scroll position.

## Left to the builder

- Grid placement presets, easing curves, and exact durations within the caps above.
- Scorpion physics tuning and silhouette drawing.
- The shader's look within "heat haze and drifting sand, subtle".
- Component boundaries.
- Which shadcn or 21st primitives to use for behavior, if any.

## Open: Armando's calls

1. **Client grouping:** confirm or correct the table above. In particular, whether
   SDSU Athletics and "Also" are the right buckets.
2. **The Rive scorpion:** commission a Rive animator (best result; costs money and about
   one to two weeks), or keep the code scorpion. Stage 4 happens only on a yes. If yes,
   the brief is a top-down scorpion with a state machine taking `speed`, `flee` and
   `scatter` inputs, in the palette above.
3. **His one line:** a hero line and a contact line in his own words, or none. Nothing
   invented goes up.
4. **BTS captions:** his own, or factual labels only.

## Armando's brief (verbatim)

> These are two websites I really like for reference. Let me know if you can design
> something minimalistic but intentional, with a strong visual identity.
>
> I love scorpions and the desert, so I'd love to build the overall aesthetic around that.
> Maybe an opening screen with MANDO and a loading animation from 0–100%, with scorpions
> crawling across the screen before smoothly transitioning into the homepage.
>
> For the work page, I'd love oversized labels and cool typography, similar to the This Was
> Major website, organizing my work by client — SDSU Basketball, NFL, Cash App, Kendra
> Scott, etc.
>
> Play around with the spacing, scale, and placement of things. Not everything needs to be
> perfectly aligned or symmetrical. I want it to feel like a raw, evolving creative
> portfolio rather than a polished corporate website. Something experimental but
> intentional, with smooth transitions between sections.
>
> Keep the desert aesthetic consistent throughout, using darker earthy tones, grain, and
> subtle textures. Minimal white, mainly for headings or elements that need to pop.
>
> For the BTS page, I'd love more photography, with different image sizes and
> unconventional placements, almost like a visual journal of my work.
>
> I'd also love to incorporate the newspaper article recently written about me and my
> creative journey.
>
> Overall, something cinematic, raw, immersive, and personal. A website that feels like its
> own little world.

References: thiswasmajor.com, jamisonmcdivitt.art, and the
[Daily Aztec article](https://thedailyaztec.com/130086/artsandculture/sdsu-fourth-year-student-builds-a-career-through-his-camera-before-graduating/).
