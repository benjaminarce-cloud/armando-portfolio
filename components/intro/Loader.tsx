"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Mark from "@/components/scorpions/Mark";
import { getLenis } from "@/components/shell/SmoothScroll";
import { BOARD_CELLS, cycleEvery, FLY_SCALE, pivot, tileSets, wordZoom } from "@/lib/board";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { displayProgress, targetProgress, type IntroSignals } from "@/lib/intro";
import type { BoardImage } from "@/lib/mosaic";

type Stage = "loading" | "holding" | "leaving" | "gone";

/** How long the opener rests on 100 before flying through. */
const HOLD_MS = 200;

/**
 * The opener: every project and every BTS frame on one board, seen through the
 * letters of MANDO.
 *
 * Every tile has three pictures of its own and cuts between them very fast —
 * faster as the count climbs — each tile off the others' beat, so the board
 * flickers like a wall of screens and itself reads as the loading. A picture
 * shows the moment it has loaded; between them, all 86 are on the board.
 * Outside the letters it is black.
 *
 * MANDO starts small in the dead centre and grows as the count climbs. At 100
 * it flies on through the screen, centred on the middle of the N, until one of
 * its strokes covers everything and only the board is left; the board then
 * fades to the page underneath.
 *
 * MANDO is a black layer the size of the screen with the letters cut out by an
 * SVG mask, and it is the letters inside the mask that are scaled, never the
 * layer: a layer scaled far past its drawn size is dropped by the graphics
 * card, which is what broke the earlier zoom. No video plays — the board is
 * stills alone, so it costs little on every load. Skip (or Esc) goes straight
 * to a quicker fly-through. Reduced motion holds each tile on one picture and
 * MANDO still, and ends on a fade.
 */
export default function Loader({ images }: { images: BoardImage[] }) {
  const root = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const zoomGroup = useRef<SVGGElement>(null);
  const wordText = useRef<SVGTextElement>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const stageRef = useRef<Stage>("loading");
  // Set by the effect: runs the fly-through, quick or not.
  const closing = useRef<(fast: boolean) => void>(() => {});

  const go = useCallback((next: Stage) => {
    stageRef.current = next;
    setStage(next);
  }, []);

  const skip = useCallback(() => closing.current(true), []);

  useEffect(() => {
    const el = root.current;
    const grid = board.current;
    const hole = word.current;
    const group = zoomGroup.current;
    const text = wordText.current;
    if (!el || !grid || !hole || !group || !text) return;
    document.body.style.overflow = "hidden";
    const stopLenis = () => getLenis()?.stop();
    stopLenis();
    const lenisRetry = setTimeout(stopLenis, 50);
    const reduced = prefersReducedMotion();

    // Where MANDO's middle is, and the middle of its N, in the mask's own
    // coordinates (which are the screen's). The letters' height is measured
    // from the glyphs, not the font's line box, which would sit them high.
    let centre = { x: hole.offsetWidth / 2, y: hole.offsetHeight / 2 };
    let nCentre = centre;
    const measure = () => {
      centre = { x: hole.offsetWidth / 2, y: hole.offsetHeight / 2 };
      const style = getComputedStyle(text);
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const all = ctx.measureText("MANDO");
      if (!all.actualBoundingBoxAscent) return;
      const baseline = centre.y + (all.actualBoundingBoxAscent - all.actualBoundingBoxDescent) / 2;
      text.setAttribute("y", String(baseline));
      text.setAttribute("dominant-baseline", "alphabetic");
      // The N is the third letter; with fewer laid out (not yet rendered,
      // or already gone) there is nothing to aim at.
      if (!text.isConnected || text.getNumberOfChars() < 3) return;
      const n = text.getExtentOfChar(2);
      const capHeight = ctx.measureText("N").actualBoundingBoxAscent;
      nCentre = { x: n.x + n.width / 2, y: baseline - capHeight / 2 };
    };
    const zoomTo = (scale: number, through = 0) => {
      const p = pivot(through, centre, nCentre);
      group.setAttribute(
        "transform",
        `translate(${centre.x} ${centre.y}) scale(${scale}) translate(${-p.x} ${-p.y})`
      );
    };
    zoomTo(wordZoom(reduced ? 40 : 0));
    document.fonts?.ready.then(() => {
      measure();
      if (reduced) zoomTo(wordZoom(40));
    });
    const onResize = () => measure();
    window.addEventListener("resize", onResize);

    // The board: every tile, its three pictures, and which one it shows.
    const tiles = [...grid.querySelectorAll<HTMLElement>(".tile")];
    const sets = tileSets(tiles.length, images.length, Math.random);
    const at = tiles.map(() => Math.floor(Math.random() * 3));
    const nextAt = tiles.map(() => 0);
    const isLoaded: boolean[] = images.map(() => false);
    const show = (i: number) => {
      // The tile's current picture if it has loaded, else the next one that has.
      const set = sets[i];
      for (let k = 0; k < set.length; k++) {
        const index = set[(at[i] + k) % set.length];
        if (isLoaded[index]) {
          at[i] = (at[i] + k) % set.length;
          tiles[i].style.backgroundImage = `url("${images[index].src}")`;
          tiles[i].classList.add("is-in");
          return;
        }
      }
    };

    // Load every still; each appears at once in the tiles that hold it.
    const signals: IntroSignals = { fonts: false, stills: 0 };
    document.fonts?.ready.then(() => (signals.fonts = true));
    let loadedCount = 0;
    const loaders = images.map((image, index) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        isLoaded[index] = true;
        loadedCount += 1;
        signals.stills = loadedCount / images.length;
        sets.forEach((set, i) => {
          if (set.includes(index) && !tiles[i].classList.contains("is-in")) show(i);
        });
      };
      img.src = image.src;
      return img;
    });

    // Set once the key listener exists; called when the opener is done, since
    // the component stays mounted (rendering nothing) after that.
    let detach = () => {};

    const finish = () => {
      detach();
      document.body.style.overflow = "";
      getLenis()?.start();
      go("gone");
      // The home reel waits for this before it starts its first film.
      window.dispatchEvent(new Event("mando:intro-done"));
    };

    closing.current = (fast: boolean) => {
      if (stageRef.current === "leaving" || stageRef.current === "gone") return;
      go("leaving");
      if (reduced) {
        gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: finish });
        return;
      }
      gsap.to(el.querySelectorAll(".loader-top, .loader-foot, .loader-bar"), { autoAlpha: 0, duration: 0.3 });
      // Through the N: from wherever the zoom has got to, on past the screen.
      const fly = { scale: Number(group.dataset.scale) || 1, through: 0 };
      const duration = fast ? 0.8 : 1.4;
      gsap
        .timeline({ onComplete: finish })
        .to(fly, {
          scale: FLY_SCALE,
          through: 1,
          duration,
          ease: "expo.in",
          onUpdate: () => zoomTo(fly.scale, fly.through),
        })
        // By the end a stroke covers the screen; the layer goes too, so no
        // edge of a letter can linger.
        .to(hole, { autoAlpha: 0, duration: duration * 0.25 }, duration * 0.75)
        // A moment of the whole board, still trading places, then the page.
        .to(el, { autoAlpha: 0, duration: 0.6, ease: "power2.out" }, duration + (fast ? 0.1 : 0.45));
    };

    const begin = performance.now();
    let last = begin;
    let shown = 0;
    let raf = 0;
    let heldAt = 0;

    const frame = (now: number) => {
      const elapsed = now - begin;
      const dt = now - last;
      last = now;

      if (stageRef.current === "loading" || stageRef.current === "holding") {
        shown = displayProgress(shown, targetProgress(signals, elapsed), dt, elapsed);
        const whole = Math.floor(shown);
        if (count.current) count.current.textContent = String(whole).padStart(3, "0");
        if (bar.current) bar.current.style.transform = `scaleX(${shown / 100})`;
        if (!reduced) {
          const scale = wordZoom(shown);
          group.dataset.scale = String(scale);
          zoomTo(scale);
        }
        if (whole >= 100 && stageRef.current === "loading") {
          go("holding");
          heldAt = now;
        }
        if (stageRef.current === "holding" && now - heldAt > HOLD_MS) closing.current(false);
      }

      // Every tile cuts to its next picture when its moment comes — each a
      // little off the beat — right through the fly-through.
      if (!reduced) {
        const every = cycleEvery(shown);
        tiles.forEach((_, i) => {
          if (now < nextAt[i]) return;
          at[i] = (at[i] + 1) % sets[i].length;
          show(i);
          nextAt[i] = now + every * (0.6 + Math.random() * 0.8);
        });
      }

      if (stageRef.current === "gone") return;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closing.current(true);
    };
    window.addEventListener("keydown", onKey);
    detach = () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(lenisRetry);
      detach();
      loaders.forEach((img) => (img.onload = null));
    };
  }, [go, images]);

  if (stage === "gone") return null;

  return (
    <div ref={root} className="loader" role="status" aria-label="Loading">
      <div ref={board} className="loader-board" aria-hidden="true">
        {Array.from({ length: BOARD_CELLS }, (_, i) => (
          <div key={i} className="tile" />
        ))}
      </div>

      {/* MANDO: a black layer with the letters cut out. */}
      <div ref={word} className="loader-word" aria-hidden="true">
        <svg>
          <defs>
            <mask id="loader-word-mask">
              <rect width="100%" height="100%" fill="#fff" />
              <g ref={zoomGroup}>
                <text
                  ref={wordText}
                  x="50%"
                  y="50%"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#000"
                  className="display"
                >
                  MANDO
                </text>
              </g>
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="#000" mask="url(#loader-word-mask)" />
        </svg>
      </div>

      <div className="frame loader-top">
        <span className="meta">Armando Aguilar — Videographer, editor, photographer</span>
        <button type="button" className="loader-skip" onClick={skip}>
          Skip
        </button>
      </div>

      <div className="frame loader-foot" aria-hidden="true">
        <Mark size={22} />
        <span ref={count} className="loader-count display">
          000
        </span>
      </div>

      <div className="loader-bar" aria-hidden="true">
        <div ref={bar} />
      </div>
    </div>
  );
}
