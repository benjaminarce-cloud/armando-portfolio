"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Mark, { ScorpionPaths } from "@/components/scorpions/Mark";
import { getLenis } from "@/components/shell/SmoothScroll";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { displayProgress, openerShapes, targetProgress, type IntroSignals } from "@/lib/intro";
import type { MosaicTile } from "@/lib/mosaic";

type Stage = "loading" | "holding" | "leaving" | "gone";

/** How long the opener rests on 100 before it flies on. */
const HOLD_MS = 250;
/** The wall is eight by six (four by twelve on a phone); projects repeat to fill it. */
const CELLS = 48;

/**
 * The opener: every project at once, playing behind a black screen, seen only
 * through a window — first the scorpion, then the letters of MANDO.
 *
 * The wall behind is the mosaic (lib/mosaic.ts): each tile appears the moment
 * its still has loaded, and eight of them play. The count follows that loading
 * (lib/intro.ts). As it climbs, the scorpion grows; between 40 and 60 it gives
 * way to MANDO, which then zooms in. At 100 the letters fly on past the screen
 * while the black dissolves, so for a moment the whole wall is in view, and
 * then the wall fades to the page underneath — Home and its reel, or whichever
 * page the visit started on.
 *
 * Each window is a black layer with the shape cut out of it (an SVG mask),
 * drawn once and grown by transform alone — a blend over the wall would have
 * to be recomputed every time one of its films drew a frame. It is in the server HTML, so nothing of the page shows before it, and
 * it plays on every full load. Skip (or Esc) goes straight to the fly-through.
 * Reduced motion keeps the count and MANDO still, and ends on a fade.
 */
export default function Loader({ tiles }: { tiles: MosaicTile[] }) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const scorpion = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const stageRef = useRef<Stage>("loading");

  const go = useCallback((next: Stage) => {
    stageRef.current = next;
    setStage(next);
  }, []);

  const leave = useCallback(
    (fast: boolean) => {
      const el = root.current;
      if (!el || stageRef.current === "leaving" || stageRef.current === "gone") return;
      go("leaving");

      const finish = () => {
        document.body.style.overflow = "";
        getLenis()?.start();
        go("gone");
        // The home reel waits for this before it starts its first film.
        window.dispatchEvent(new Event("mando:intro-done"));
      };
      if (prefersReducedMotion()) {
        gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: finish });
        return;
      }
      const chrome = el.querySelectorAll(".loader-top, .loader-foot, .loader-bar");
      const fly = fast ? 0.6 : 1;
      gsap
        .timeline({ onComplete: finish })
        .to(chrome, { autoAlpha: 0, duration: 0.3, ease: "power2.out" }, 0)
        .to(scorpion.current, { autoAlpha: 0, duration: 0.3 }, 0)
        .to(word.current, { scale: 7, duration: fly, ease: "expo.in" }, 0)
        .to(word.current, { autoAlpha: 0, duration: 0.45, ease: "power2.in" }, fly * 0.55)
        .to(el, { autoAlpha: 0, duration: 0.6, ease: "power2.out" }, fly + 0.15);
    },
    [go]
  );

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    document.body.style.overflow = "hidden";
    const stopLenis = () => getLenis()?.stop();
    stopLenis();
    const lenisRetry = setTimeout(stopLenis, 50);
    const reduced = prefersReducedMotion();

    // What has loaded. Stills and films may have finished before this ran (they
    // are in the server HTML), so each is checked as well as listened for.
    const stills = new Set<number>();
    const films = new Set<number>();
    const filmCount = el.querySelectorAll("video[data-film]").length;
    const signals: IntroSignals = { fonts: false, stills: 0, films: filmCount ? 0 : 1 };
    document.fonts?.ready.then(() => (signals.fonts = true));

    const show = (node: Element) => node.closest(".loader-tile")?.classList.add("is-in");
    const onStill = (img: HTMLImageElement) => {
      stills.add(Number(img.dataset.still));
      signals.stills = stills.size / tiles.length;
      show(img);
    };
    const onFilm = (video: HTMLVideoElement) => {
      films.add(Number(video.dataset.film));
      signals.films = films.size / filmCount;
      show(video);
    };
    const cleanups: (() => void)[] = [];
    el.querySelectorAll<HTMLImageElement>("img[data-still]").forEach((img) => {
      if (img.complete && img.naturalWidth > 0) onStill(img);
      else {
        const handler = () => onStill(img);
        img.addEventListener("load", handler, { once: true });
        cleanups.push(() => img.removeEventListener("load", handler));
      }
    });
    el.querySelectorAll<HTMLVideoElement>("video[data-film]").forEach((video) => {
      if (video.readyState >= 3) onFilm(video);
      else {
        const handler = () => onFilm(video);
        video.addEventListener("canplay", handler, { once: true });
        cleanups.push(() => video.removeEventListener("canplay", handler));
      }
    });

    if (reduced) {
      gsap.set(scorpion.current, { autoAlpha: 0 });
      gsap.set(word.current, { autoAlpha: 1, scale: 1 });
    }

    const start = performance.now();
    let last = start;
    let shown = 0;
    let raf = 0;
    let heldAt = 0;

    const frame = (now: number) => {
      const elapsed = now - start;
      shown = displayProgress(shown, targetProgress(signals, elapsed), now - last, elapsed);
      last = now;
      const whole = Math.floor(shown);
      if (count.current) count.current.textContent = String(whole).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${shown / 100})`;
      if (!reduced) {
        const shapes = openerShapes(shown);
        gsap.set(scorpion.current, { autoAlpha: shapes.scorpion.opacity, scale: shapes.scorpion.scale });
        gsap.set(word.current, { autoAlpha: shapes.word.opacity, scale: shapes.word.scale });
      }

      if (whole >= 100 && stageRef.current === "loading") {
        go("holding");
        heldAt = now;
      }
      if (stageRef.current === "holding" && now - heldAt > HOLD_MS) {
        leave(false);
        return;
      }
      if (stageRef.current === "leaving" || stageRef.current === "gone") return;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") leave(true);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(lenisRetry);
      window.removeEventListener("keydown", onKey);
      cleanups.forEach((undo) => undo());
    };
  }, [go, leave, tiles.length]);

  if (stage === "gone") return null;

  return (
    <div ref={root} className="loader" role="status" aria-label="Loading">
      <div className="loader-mosaic" aria-hidden="true">
        {Array.from({ length: CELLS }, (_, i) => {
          const tile = tiles[i % tiles.length];
          // A project that repeats to fill the wall repeats as a still only.
          const film = i < tiles.length ? tile.film : undefined;
          return (
            <div key={i} className="loader-tile">
              {/* Plain <img>: the stills are already sized by Cloudinary, and the
                  opener needs to see each one finish loading. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tile.still} alt="" data-still={i % tiles.length} decoding="async" />
              {film ? <video src={film} data-film={i} muted loop autoPlay playsInline preload="auto" /> : null}
            </div>
          );
        })}
      </div>

      {/* Each window is a black layer twice the size of the screen with a hole
          cut in it by an SVG mask. The layer is drawn once; growing it is a
          transform, so the films underneath never make it redraw. */}
      <div ref={scorpion} className="loader-hole" aria-hidden="true">
        <svg>
          <defs>
            <mask id="loader-hole-scorpion">
              <rect width="100%" height="100%" fill="#fff" />
              <svg width="100%" height="100%" viewBox="-106 -106 312 312">
                <ScorpionPaths color="#000" weight={1.5} />
              </svg>
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="#000" mask="url(#loader-hole-scorpion)" />
        </svg>
      </div>
      <div ref={word} className="loader-hole loader-hole-word" aria-hidden="true">
        <svg>
          <defs>
            <mask id="loader-hole-word">
              <rect width="100%" height="100%" fill="#fff" />
              <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fill="#000" className="display">
                Mando
              </text>
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="#000" mask="url(#loader-hole-word)" />
        </svg>
      </div>

      <div className="frame loader-top">
        <span className="meta">Armando Aguilar — Videographer, editor, photographer</span>
        <button type="button" className="loader-skip" onClick={() => leave(true)}>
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
