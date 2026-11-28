# Mando Desert Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Mando's portfolio as the desert site in the spec:
- a 0–100 loader with scorpions
- Work organized by client, with split and pinned oversized labels
- a BTS journal with parallax
- a Press page
- Lenis scroll and dune-wipe transitions
- a heat-haze shader

**Architecture:**
- Content stays in `lib/`, which gains `clients.ts`, `press.ts`, `bts.ts`, and `client` and
  `drop` fields on `Project`.
- Persistent chrome lives in the root layout: smooth scroll, grain, nav, footer, the
  transition overlay and the loader. Pages render only their content.
- Motion is GSAP only (ScrollTrigger and SplitText), driven alongside Lenis from GSAP's
  ticker.
- Pure logic (client grouping, loader progress, scorpion IK and steering) lives in plain
  TS modules with Vitest tests. UI is verified in Chrome DevTools.

**Tech Stack:** Next 16.1.1 (App Router), React 19.2.3, Tailwind 4, gsap 3.15, @gsap/react 2.1,
lenis 1.3, vitest, Cloudinary, raw WebGL.

**Spec:** `docs/superpowers/specs/2026-11-28-mando-desert-site-design.md`

## Global Constraints

- **Colors:** night `#0E0A07`, ground `#16100B`, dune `#1F160F`, bone `#EFE7DA`, sand
  `#B49A7C`, dust `#9C8770`, copper `#C77B3E`, scorpion `#0A0604`, paper `#D4C6AD`.
- **Fonts:** Big Shoulders Display (700/900), Instrument Serif (400 roman and italic),
  IBM Plex Mono (400/500), all via `next/font/google`. Inter is removed.
- **Timing caps:** the loader has a ~1.8s floor and a ~4.5s ceiling and runs once per
  session (sessionStorage key `mando:intro`). A page transition takes at most 1.2s in
  total.
- **Reduced motion:**
  - no Lenis
  - static scorpions
  - no split animation
  - static grain
  - 150ms fade transitions
  - no parallax
- **Video:** previews mount only near the viewport (TilePreview `auto`). At most ~8 in
  flight on /work.
- **Images:** `images.unoptimized` stays true, and all media goes through `lib/media.ts`.
- **Copy:**
  - No invented copy.
  - Quotes are verbatim from the Daily Aztec, each under 125 characters, with curly
    quotes.
  - BTS captions are factual or empty.
  - No `→` glyphs on links.
  - Numbering only on "The climb".
- New drops lead `projects`, and the newest drop gets the "New" mark, derived from data.
- Copy and code comments follow the existing repo voice: plain sentences explaining why.
- Phones: everything works at 390px, without pinning or parallax on touch or narrow
  screens.

## Review Focus

1. **Deep link from a cold session** (for example `/work/cash-app`). The loader plays once,
   then reveals *that* page, not home. Test: `loaderShouldRun` in Task 10.
2. **Back and forward buttons after a transition.** There's no stuck overlay and no stale
   scroll position. Test: the Task 9 manual check, plus `nextWipePhase` unit tests.
3. **Reduced motion.** Every animated component checks
   `matchMedia('(prefers-reduced-motion: reduce)')` and degrades. Test: the Task 13
   DevTools emulation pass.
4. **A project whose client has only one or two pieces.** This takes the single-feature
   layout, never an empty grid. Test: `chapterLayout` in Task 6.
5. **Fonts arriving after SplitText runs.** Labels must re-split with no overflow. Handled
   by `autoSplit` with `document.fonts.ready`, and checked in Task 6 by throttling the
   network in DevTools.

---

### Task 1: Tooling and dependencies

**Files:**
- Modify: `package.json`, `.gitignore`
- Create: `vitest.config.ts`

- [ ] Run `npm i gsap@3.15.1 @gsap/react@2.1.2 lenis@1.3.29` and
  `npm i -D vitest@^3`. Add the script `"test": "vitest run"`.
- [ ] In `vitest.config.ts`, set `environment: "node"`, alias `@` to the repo root, and set
  `include: ["lib/**/*.test.ts"]`.
- [ ] Add `DECEMBER UPDATE.zip` to `.gitignore` under the drop zips.
- [ ] Run `npx vitest run --passWithNoTests` and confirm it exits 0.
- [ ] Commit: "Add GSAP, Lenis and Vitest".

### Task 2: Clients and drops in the data

**Files:**
- Create: `lib/clients.ts`, `lib/clients.test.ts`
- Modify: `lib/projects.ts`, which gains `client: ClientId` and `drop?: string` on every
  entry

**Interfaces:**
- Produces:
  ```ts
  type ClientId = "sdsu-basketball"|"nfl"|"cash-app"|"kendra-scott"|"nascar"|"blenders"|"sdsu-athletics"|"also"
  type Client = { id: ClientId; label: string; line: string }
  ```
  - `clients: Client[]`: ordered as in the spec table.
  - `projectsFor(id: ClientId): Project[]`: authored order, excluding `reel`.
  - `clientCount(id): number`
  - `NEWEST_DROP: string`: the max `drop` across projects.
  - `isNew(p: Project): boolean`

- [ ] **Write the tests** in `lib/clients.test.ts`:
  - `every project except reel has a client listed in clients`
  - `clientCount matches projectsFor().length for every client`
  - `NEWEST_DROP === "2026-12"`. Fails until Task 3 adds the drop, so write it now with
    `it.todo` and switch it on in Task 3.
  - `isNew is true only for projects whose drop === NEWEST_DROP`
  - `labels`: `clients.map(c => c.label)` starts with
    `["SDSU Basketball","NFL","Cash App","Kendra Scott"]`
- [ ] Run `npm test` and confirm it fails because `lib/clients.ts` is missing.
- [ ] **Implement.** Labels are "SDSU Basketball", "NFL", "Cash App", "Kendra Scott",
  "NASCAR", "Blenders", "SDSU Athletics", "Also".
  - `line` holds only facts already in the repo or the article. For example, Cash App's
    is "Lightning Lake Bait House — ComplexCon 2026". It's empty where there's nothing
    factual to say.
  - Tag every project per the spec table. `reel` gets `client: "also"`, and `projectsFor`
    excludes it.
  - Tag the Sept, Oct and Nov drops `drop: "2026-09"|"2026-10"|"2026-11"` from git
    history (`git show 7951c01 6504d14 dff63a6 --stat`).
- [ ] Run `npm test` and confirm it passes, apart from the todo.
- [ ] Commit: "File every project under a client".

### Task 3: The December drop

**Files:**
- Modify: `scripts/transcode.sh` (DEC root and entries), `scripts/posters.sh`,
  `scripts/prep-photos.sh` (a `DEC` root and a `FOLDERS` entry for the BTS folder),
  `lib/clips.ts`, `lib/projects.ts`, `lib/photo-manifest.ts` (regenerated)

- [ ] **Identify the clips.**
  - Look at the 33% and 66% frames in `build/design-canvas/frames/dec-*` for each clip.
  - Compare `cmp` and size of `media/december-2026/GAME1PRE.mov` against
    `media/november-2026/GAME1PRE.mov`. If they're identical, skip it.
  - Pull frames from `workkk.mov` and `CINEUSC.mov` with `ffmpeg -ss <t> -i … -frames:v 1`,
    then file each by what it shows.
- [ ] **Add the DEC entries to `transcode.sh`.** Slugs are `maryland-pregame`,
  `maryland-recap`, `nm-state-pregame`, `long-beach-pregame`, `gladden`,
  `players-era-teaser`, `complex-deliverable`, `cine-usc`, `bts-chill`, `studio-day`, plus
  `workkk` under a slug that names what it is. Run
  `SKIP_EXISTING=1 scripts/transcode.sh build/media <slugs…>` in the background.
- [ ] **Convert the HEIC** with `sips -s format jpeg`.
- [ ] **Add the BTS folder** as a `FOLDERS` entry with prefix `bts-dec`, then run
  `scripts/prep-photos.sh`, then `node scripts/photo-manifest.js`.
- [ ] **Pick posters** from candidate frames and add them to `posters.sh`, then run it.
- [ ] **Add clips** to `lib/clips.ts` with true ratios from `ffprobe`.
- [ ] **Add projects** at the top of `projects`, each with `drop: "2026-12"`:
  - The SDSU Basketball pieces as one project per game. Maryland holds both the pregame
    and the recap.
  - The Complex deliverable goes into the existing `cash-app` project's media, and that
    project gets `drop: "2026-12"`.
  - `bts-chill` and `studio-day` are clips only. They're referenced from `lib/bts.ts` and
    aren't projects.
- [ ] Switch on the `NEWEST_DROP` test and confirm `npm test` passes.
- [ ] Run `npm run cloudinary:upload -- <each new slug and bts-dec>` and confirm the
  upload prints each id.
- [ ] Commit: "Add the December drop".

### Task 4: Press and BTS content

**Files:**
- Create: `lib/press.ts`, `lib/bts.ts`, `lib/content.test.ts`

**Interfaces:**
- Produces:
  - `article`: `{ outlet: "The Daily Aztec"; section: "Arts & Culture"; date: "2026-11-24"; headline; dek; byline: "Anasofia Navarro"; href; photo: string }`.
    `photo` is the manifest slug of his desk frame.
  - `quotes: { text: string; about: string }[]`
  - `climb: { when: string; what: string }[]`
  - `JournalItem = { kind: "photo"|"video"; slug: string; caption?: string; size: "s"|"m"|"l"; depth: 0|1|2 }`
  - `journal: { id: string; title: string; line?: string; items: JournalItem[] }[]`

- [ ] **Write the tests** in `lib/content.test.ts`:
  - `every quote is under 125 chars and uses curly quotes only, with no straight '`
  - `quotes are a subset of the verbatim list`. The list is pasted in the test as a
    constant: the 8 quotes from the article report.
  - `every journal photo slug exists in PHOTO_MANIFEST`
  - `every journal video slug exists in clips`
  - `climb has 7 entries in order` (Mexicali → Now)
- [ ] Run it and confirm it fails.
- [ ] **Implement.**
  - **Headline and dek** are exactly as published.
  - **Quotes:** use "Majoring in accounting was always a safety net.", "It’s always a climb.
    There’s a lot of repetition involved,", "I was definitely scared when I decided to
    change majors." and "Being an immigrant adds another layer to it."
  - **Climb:** the 7 entries from the canvas's timeline (spec: Press).
  - **Journal:** four chapters (the gym, the road, the studio, the desk) built from the
    `bts-dec-*` frames, the `me-*` frames and the canvas's BTS frames. For the canvas
    frames, find the matching masters in the December folder or `mePhotos`.
  - **Captions:** factual (event or place) or omitted.
- [ ] Run it and confirm it passes.
- [ ] Commit: "Write the press and journal content".

### Task 5: The shell

**Files:**
- Rewrite: `app/globals.css`, `app/layout.tsx`, `components/SiteFooter.tsx`
- Create: `components/shell/SmoothScroll.tsx`, `components/shell/Grain.tsx`,
  `components/shell/Nav.tsx`, `public/grain.png`
- Delete: `components/SiteMark.tsx`, `components/Hero.tsx`, `components/Mosaic.tsx`,
  `app/video/`, `app/photo/`, `app/me/`, `app/socials/`
- Modify: `next.config.ts` (redirects)

**Interfaces:**
- `SmoothScroll` is a client component wrapping children. It exports
  `useLenis(): Lenis | null`. It registers `ScrollTrigger` and `SplitText` once, through
  `gsap.registerPlugin` in `lib/gsap.ts`, which exports `gsap`, `ScrollTrigger` and
  `SplitText`.
- `Nav` takes no props and highlights the active route via `usePathname`.

- [ ] **Generate the grain tile** with
  `magick -size 256x256 xc:gray50 +noise Gaussian -colorspace Gray -alpha set -channel A -evaluate set 9% public/grain.png`.
  It must come out under 120 KB.
- [ ] **Write the CSS.** Colors go in `@theme` as `--color-night` and so on. Fonts go in as
  `--font-display`, `--font-serif` and `--font-mono`.
  - Utilities: `.label` (display 900, uppercase, line-height .8, tracking -.015em),
    `.outline` (transparent fill with 1.5px bone stroke) and `.frame` (side padding
    `clamp(16px,3.4vw,48px)`).
- [ ] **Write the layout:** fonts → `SmoothScroll` → `Grain` → `Nav` → `{children}` →
  `SiteFooter` → `Analytics`.
- [ ] **Write the Lenis wiring:**
  - `new Lenis({ autoRaf: false })`
  - `gsap.ticker.add(t => lenis.raf(t * 1000))` and `gsap.ticker.lagSmoothing(0)`
  - `lenis.on("scroll", ScrollTrigger.update)`
  - It isn't created at all under reduced motion.
- [ ] **Write the footer:**
  - The email `a.mando.film@gmail.com` in display type.
  - Socials from `lib/socials.ts`.
  - "Mexicali — San Diego" and "© 2026 Armando Aguilar".
  - `id="contact"`.
  - The footer scorpion slot, filled in Task 11.
- [ ] **Write the redirects:**
  - `/video` → `/work` and `/photo` → `/work`
  - `/me` → `/bts`
  - `/socials` → `/#contact` and `/contact` → `/#contact`
  - `/about` → `/press`
  - Keep the film map. The `/video/:slug` fallback becomes `/work`.
- [ ] **Verify:** `npm run build` passes and `npm run lint` is clean. With the dev server
  running, `curl -sI localhost:3000/me` shows a 308 to `/bts`.
- [ ] Commit: "Rebuild the shell for the desert site".

### Task 6: Work, by client

**Files:**
- Create: `app/work/page.tsx`, `components/work/ClientChapter.tsx`,
  `components/work/SplitLabel.tsx`, `components/work/OffsetGrid.tsx`,
  `lib/layout.ts`, `lib/layout.test.ts`
- Reuse: `components/TilePreview.tsx` in mode `auto`

**Interfaces:**
- `chapterLayout(count: number): "feature" | "grid"`: returns `"feature"` when
  `count <= 2`.
- `placements(count: number, seed: number): { col: string; offset: number }[]`. `col` is a
  12-column `grid-column` value and `offset` is a `margin-top` in px.
- `SplitLabel({ text, outline?, pin?: boolean, as? })`

- [ ] **Write the tests** in `lib/layout.test.ts`:
  - `chapterLayout(1) === "feature"`, `chapterLayout(2) === "feature"`,
    `chapterLayout(3) === "grid"`
  - `placements(n, s)` returns n items.
  - Every `col` stays within columns 1–13.
  - Two seeds give different first placements.
  - The result is deterministic for the same seed.
- [ ] Run it and confirm it fails.
- [ ] **Implement `placements`.** Pick from six presets drawn from the canvas Work board
  (s1–s8 and c1–c3), rotated by seed.
- [ ] Run it and confirm it passes.
- [ ] **Write the components.**
  - **SplitLabel**
    - `SplitText.create(el, { type: "chars", autoSplit: true, onSplit })`, which tweens
      chars from `yPercent: 110` with a 0.02 stagger when the label enters.
    - With `pin`, a ScrollTrigger pins it from `top 12%` until the chapter's end, under
      `matchMedia("(min-width: 900px) and (hover: hover)")`.
    - It reverts on unmount, via `useGSAP` scope.
  - **The Work page:**
    - "Work" as an oversized label.
    - A client index with `clientCount`.
    - Then one `ClientChapter` per client: the label, then OffsetGrid or the feature
      layout, then rows (title, subject, role, year) linking to `/work/[slug]`.
    - The "New" mark from `isNew`.
- [ ] **Verify in DevTools at 1440, 768 and 390:**
  - Labels split, pin and release.
  - No horizontal scroll.
  - Use the network panel to count video requests while scrolling. It must stay at or
    under 8.
- [ ] Commit: "Build Work by client".

### Task 7: Home

**Files:**
- Rewrite: `app/page.tsx`
- Create: `components/home/Hero.tsx`, `components/home/Ticker.tsx`,
  `components/home/ClientList.tsx`, `components/home/HoverPreview.tsx`

- [ ] **The hero:**
  - The `intro-hero` video goes through `heroUrl`. It's muted and set imperatively before
    `play()`, as the README describes, with a poster fallback.
  - Filter: `sepia(.28) saturate(.85) brightness(.56)`.
  - A bottom gradient into ground.
  - An `h1` of MANDO at `clamp(120px,28vw,430px)`, bleeding off the bottom.
  - A line with his name and roles.
- [ ] **The ticker:** the names of the projects where `isNew`, in a CSS marquee on one
  copper band rotated -1.2deg. It's static under reduced motion.
- [ ] **Newest work:** the first four `isNew` projects in the canvas's a1–a4 placements,
  using TilePreview `auto`.
- [ ] **ClientList:**
  - Oversized labels alternating solid and outline, with margins from
    `[0,22,6,14,2,30]vw` on desktop.
  - Counts as `<sup>`.
  - Each links to `/work#<id>`.
  - **HoverPreview** (desktop with hover only): one `<video>` element follows the cursor
    through `gsap.quickTo`, and its src switches to the hovered client's first video
    preview.
- [ ] **Below that:** the press quote (`quotes[1]`), which links to `/press`, and five
  journal frames scattered, which link to `/bts`.
- [ ] **Verify:** screenshots at three widths. The hero video plays muted, and its poster
  shows first.
- [ ] Commit: "Build the home page".

### Task 8: Project page, BTS, Press

**Files:**
- Modify: `app/work/[slug]/page.tsx`, `components/Breakdown.tsx`,
  `components/Lightbox.tsx`, `components/FilmPlayer.tsx` (restyle only, layout logic
  unchanged)
- Create: `app/bts/page.tsx`, `components/bts/Journal.tsx`, `app/press/page.tsx`,
  `components/press/Clipping.tsx`

- [ ] **Project page:** a client line linking back to its `/work` chapter, the title as
  `.label`, a mono credit line with role and year, then Breakdown. The old caps classes
  become the new tokens.
- [ ] **The journal:**
  - Items land in the 12-column grid by `size` (s = 3 columns, m = 4–5, l = 7) at cycled
    offsets, with rotation −2° to 2° from a seeded value.
  - Each depth gets a ScrollTrigger `yPercent` scrub: 0 → −6, 1 → −14, 2 → −24.
  - Videos play through TilePreview `auto`.
  - Clicking opens the Lightbox over the journal's photos.
- [ ] **Press:**
  - "Press" as an outline label.
  - The Clipping (paper `#D4C6AD`, multiply grain, `rotate(-1.4deg)`; `none` under
    900px).
  - The quotes, offset.
  - "The climb" as a numbered list.
  - The link out.
- [ ] **Verify:** screenshots at three widths, Lightbox keyboard navigation (←/→/Esc), and
  parallax that's off under reduced motion.
- [ ] Commit: "Build the project, BTS and press pages".

### Task 9: Dune-wipe transitions

**Files:**
- Create: `components/shell/Transition.tsx` (provider and overlay),
  `components/shell/TransitionLink.tsx`, `lib/wipe.ts`, `lib/wipe.test.ts`
- Modify: every internal `Link` in the components above becomes `TransitionLink`

**Interfaces:**
- `nextWipePhase(phase: "idle"|"covering"|"covered"|"uncovering", event: "click"|"covered"|"routeChanged"|"uncovered"|"pop"): phase`
- `useTransitionRouter(): { go(href: string): void }`

- [ ] **Write the tests:**
  - idle + click → covering
  - covering + covered → covered
  - covered + routeChanged → uncovering
  - uncovering + uncovered → idle
  - idle + pop → uncovering
  - covering + click → covering (a double-click is ignored)
- [ ] Run them and confirm they fail.
- [ ] **Implement it, then build the overlay.**
  - The overlay is a fixed SVG: two dune bands (`dune`, `night`) whose leading edge is a
    wave path. Its `xPercent` tweens 100 → 0 for cover (0.5s, `power3.inOut`) and
    0 → −100 for uncover.
  - On `covered`, call `router.push(href)`.
  - When `usePathname` changes, run `lenis.scrollTo(0,{immediate:true})` and
    `ScrollTrigger.refresh()`, then uncover.
  - `popstate` → `pop`.
  - Modified clicks (meta, ctrl, shift, middle button) and same-path links fall through
    to the native behavior.
  - Under reduced motion: a 150ms opacity fade.
- [ ] Run the tests and confirm they pass.
- [ ] **Manual check in DevTools:** Work → BTS → back → forward. There's no stuck overlay,
  scroll is at the top, and the pins rebuild.
- [ ] Commit: "Wipe between pages with a dune".

### Task 10: The loader

**Files:**
- Create: `components/intro/Loader.tsx`, `lib/intro.ts`, `lib/intro.test.ts`
- Modify: `app/layout.tsx`, which gets an inline `<head>` script and the Loader

**Interfaces:**
- `loaderShouldRun(storage: Pick<Storage,"getItem">): boolean`
- `targetProgress(signals: { fonts: boolean; poster: boolean; video: boolean }, elapsedMs: number): number`.
  Weights: fonts .25, poster .25, video .5. Time is capped at 4500ms, after which it
  returns 100.
- `displayProgress(shown: number, target: number, dtMs: number, elapsedMs: number): number`.
  It moves toward the target and never moves backward. It doesn't reach 100 before
  1800ms.

- [ ] **Write the tests:**
  - `loaderShouldRun` is false when `mando:intro` is set.
  - `targetProgress` with all signals equals 100.
  - With none at 4500ms it equals 100.
  - With none at 0ms it equals 0.
  - `displayProgress` is monotonic over random targets.
  - `displayProgress` is less than 100 at 1700ms even when the target is 100.
- [ ] Run them and confirm they fail.
- [ ] Implement.
- [ ] Run them and confirm they pass.
- [ ] **The head script:**
  `try{if(sessionStorage.getItem("mando:intro"))document.documentElement.dataset.intro="seen"}catch{}`.
  `html[data-intro=seen] .loader{display:none}`.
- [ ] **The Loader:**
  - The canvas's Opening layout: the name, roles and Mexicali → San Diego across the top.
  - The MANDO outline at `clamp(140px,24vw,340px)`, filled bottom-up via a
    `background-clip:text` gradient at the progress value.
  - The 000–100 counter.
  - The copper bar.
  - Dune contour SVG.
  - A "Skip intro" button, and Esc.
  - **At 100:** scorpions to `scatter` → 600ms → `clip-path: inset(0 0 100% 0)` over 1.25s,
    `cubic-bezier(.77,0,.18,1)` → set the storage key → unmount.
  - The page under it is the requested route. The loader sits over `children` in the
    layout.
- [ ] **Verify:**
  - A cold load of `/work/cash-app` plays the loader, then shows cash-app.
  - Reloading in the same tab shows no loader and no flash.
  - Skip works.
- [ ] Commit: "Open on the 0–100 loader".

### Task 11: Scorpions in code

**Files:**
- Create: `lib/scorpion/ik.ts`, `lib/scorpion/steer.ts`, `lib/scorpion/scorpion.test.ts`,
  `components/scorpions/Scorpions.tsx`, `components/scorpions/draw.ts`
- Modify: `components/intro/Loader.tsx` and `components/SiteFooter.tsx` mount it

**Interfaces:**
- `solveTwoBone(hip: V, target: V, a: number, b: number, bend: 1|-1): { knee: V; foot: V }`
  where `V = {x:number;y:number}`. Unreachable targets are clamped along the hip→target
  line.
- `stepSteer(s: Body, ctx: { mode: "wander"|"scatter"; pointer: V|null; bounds: {w:number;h:number}; dt: number; rand: () => number }): Body`
  where `Body = { pos: V; heading: number; speed: number; gone: boolean }`.
- `<Scorpions mode="wander"|"scatter" count={n} scale={[min,max]} onGone={() => void} />`.
  This is the Rive-swappable interface.

- [ ] **Write the tests:**
  - `solveTwoBone` with a reachable target: `|hip−knee| ≈ a` and `|knee−foot| ≈ b`
    (within 1e-6), and the foot equals the target.
  - With an unreachable target, the foot lies on the hip→target ray at distance `a+b`.
  - `bend` flips which side the knee is on.
  - `stepSteer` with the pointer within 160px moves away (distance increases).
  - `stepSteer` in scatter mode heads out of bounds and sets `gone` once it's beyond the
    bounds plus a margin.
- [ ] Run them and confirm they fail.
- [ ] Implement.
- [ ] Run them and confirm they pass.
- [ ] **Drawing.** Use one 2D canvas, DPR-scaled, with `#0A0604` fill and a soft shadow.
  - The body is two ellipses.
  - The tail is 5 segments plus the stinger, following with lag.
  - The pincers are two arms with claws.
  - The 8 legs move in an alternating tetrapod gait. A foot replants when it's more than
    0.6 × the leg's reach from its rest point, with a 90ms arc.
  - Under reduced motion it draws one still frame and stops.
- [ ] **Verify:** a DevTools performance trace of the loader shows the canvas frame under
  4ms of scripting. Scorpions flee the cursor and scatter at 100.
- [ ] Commit: "Let the scorpions walk".

### Task 12: Heat haze

**Files:**
- Create: `components/intro/HeatHaze.tsx`
- Modify: `components/intro/Loader.tsx`

- [ ] **Write the shader.** Use raw WebGL1 and a fullscreen triangle.
  - The fragment shader draws dune bands with UVs offset by two octaves of value noise
    over time (haze strength 0.004), plus drifting sand: hashed points moving +x with a
    sine wobble, at alpha ≤ 0.18.
  - Colors come from the tokens.
- [ ] **Fallbacks:**
  - No WebGL, or reduced motion: render nothing and keep the SVG contours.
  - Pause the RAF when the loader unmounts.
  - Cap DPR at 1.5.
- [ ] **Verify:** the trace shows a steady 60fps during the loader. Screenshot it.
- [ ] Commit: "Put heat haze behind the loader".

### Task 13: Verification pass

- [ ] Run `npm test`, `npm run lint` and `npm run build`. All must pass.
- [ ] **DevTools on `next start`:**
  - Performance traces of /work and /bts while scrolling: CLS under 0.05, and no long
    tasks over 50ms while scrolling.
  - Emulate reduced motion and walk every page.
  - Do a keyboard-only pass.
  - Take screenshots at 390, 768 and 1440 for every page.
- [ ] Fix whatever these turn up, then commit.
- [ ] Ask the user before pushing `desert` for a Vercel preview.

Stage 4 (the Rive file) has no task. It waits for Armando's decision, and the
`<Scorpions>` interface is the swap point.
