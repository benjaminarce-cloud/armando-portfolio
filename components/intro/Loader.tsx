"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Mark from "@/components/scorpions/Mark";
import { getLenis } from "@/components/shell/SmoothScroll";
import { containRect, flipEvery, pickNext, waveDelay, wordScale } from "@/lib/flap";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { displayProgress, targetProgress, type IntroSignals } from "@/lib/intro";
import type { BoardImage } from "@/lib/mosaic";

type Stage = "loading" | "holding" | "leaving" | "gone";

/** How long the opener rests on 100 before the closing wave. */
const HOLD_MS = 250;
/** Twelve by seven on a desktop; the styles show fewer on smaller screens. */
const CELLS = 84;

/** What a tile shows: a picture (cropped to fill, or placed as a piece of a larger one), or nothing. */
type Face = { url: string; size?: string; position?: string } | null;

const paint = (el: Element | null, face: Face) => {
  if (!(el instanceof HTMLElement)) return;
  if (!face) {
    el.style.backgroundImage = "none";
    return;
  }
  el.style.backgroundImage = `url("${face.url}")`;
  el.style.backgroundSize = face.size ?? "cover";
  el.style.backgroundPosition = face.position ?? "center";
};

/**
 * The opener: a split-flap board of every project and every BTS frame, seen
 * through the letters of MANDO.
 *
 * The board fills as its stills load, each tile flapping in the way a station
 * departures board does — the top half folds down, the bottom half of the next
 * picture drops into place — and then keeps flipping to new pictures, faster as
 * the count climbs, so the board itself reads as the loading. Outside the
 * letters it is only just visible in the dark. MANDO sits dead centre and
 * zooms in slowly the whole time.
 *
 * At 100 the letters dissolve and a wave runs out from the centre of the board,
 * flipping every tile once more: on Home the tiles assemble the first frame of
 * the Top 5 across the whole board, exactly where the reel will show it, and
 * the opener hands over to the reel; on any other page they flip to black.
 *
 * MANDO is a black layer with the letters cut out by an SVG mask, laid out at
 * its full size and only ever scaled down from it — scaled past what it was
 * drawn at, a layer that size is dropped by the graphics card. No video plays:
 * the board is stills alone, so it costs little on every load. Skip (or Esc)
 * goes straight to a quicker wave. Reduced motion fills the board without
 * flipping, holds MANDO still and ends on a fade.
 */
export default function Loader({ images }: { images: BoardImage[] }) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const wordText = useRef<SVGTextElement>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const stageRef = useRef<Stage>("loading");
  // Set by the effect: runs the closing wave, quick or not.
  const closing = useRef<(fast: boolean) => void>(() => {});

  const go = useCallback((next: Stage) => {
    stageRef.current = next;
    setStage(next);
  }, []);

  const skip = useCallback(() => closing.current(true), []);

  useEffect(() => {
    const el = root.current;
    const hole = word.current;
    const text = wordText.current;
    if (!el || !hole || !text) return;
    document.body.style.overflow = "hidden";
    const stopLenis = () => getLenis()?.stop();
    stopLenis();
    const lenisRetry = setTimeout(stopLenis, 50);
    const reduced = prefersReducedMotion();

    // MANDO dead centre: the letters' own top and bottom, measured, rather
    // than the font's line box, which sits them high.
    const centreWord = () => {
      const style = getComputedStyle(text);
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const m = ctx.measureText(text.textContent ?? "");
      if (!m.actualBoundingBoxAscent) return;
      const y = hole.offsetHeight / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      text.setAttribute("y", String(y));
      text.setAttribute("dominant-baseline", "alphabetic");
    };
    document.fonts?.ready.then(centreWord);
    window.addEventListener("resize", centreWord);

    // The board.
    const cells = [...el.querySelectorAll<HTMLElement>(".flap")];
    const parts = cells.map((cell) => {
      const [sTop, sBot, lTop, lBot] = [...cell.children] as HTMLElement[];
      return {
        sTop: sTop.firstElementChild,
        sBot: sBot.firstElementChild,
        lTop,
        lBot,
        lTopFace: lTop.firstElementChild,
        lBotFace: lBot.firstElementChild,
        lTopShade: lTop.lastElementChild,
        lBotShade: lBot.lastElementChild,
      };
    });
    const visible = cells.flatMap((cell, i) => (cell.offsetParent !== null ? [i] : []));
    const current: Face[] = cells.map(() => null);
    const showing: number[] = cells.map(() => -1);
    const busy: boolean[] = cells.map(() => false);
    const running = new Set<gsap.core.Timeline>();

    const flip = (i: number, face: Face, index: number, delay = 0, quick = false) => {
      const p = parts[i];
      if (reduced) {
        paint(p.sTop, face);
        paint(p.sBot, face);
        current[i] = face;
        showing[i] = index;
        return;
      }
      busy[i] = true;
      paint(p.sTop, face);
      paint(p.lBotFace, face);
      paint(p.lTopFace, current[i]);
      gsap.set(p.lTop, { rotationX: 0, autoAlpha: 1 });
      gsap.set(p.lBot, { rotationX: 90, autoAlpha: 1 });
      const d = quick ? 0.7 : 1;
      const tl = gsap.timeline({
        delay,
        onComplete: () => {
          paint(p.sBot, face);
          gsap.set([p.lTop, p.lBot], { autoAlpha: 0 });
          current[i] = face;
          showing[i] = index;
          busy[i] = false;
          running.delete(tl);
        },
      });
      tl.to(p.lTop, { rotationX: -90, duration: 0.2 * d, ease: "power1.in" }, 0)
        .fromTo(p.lTopShade, { opacity: 0 }, { opacity: 0.6, duration: 0.2 * d, ease: "power1.in" }, 0)
        .to(p.lBot, { rotationX: 0, duration: 0.28 * d, ease: "power3.out" }, 0.2 * d)
        .fromTo(p.lBotShade, { opacity: 0.6 }, { opacity: 0, duration: 0.28 * d, ease: "power2.out" }, 0.2 * d);
      running.add(tl);
    };

    const pickCell = (filled: boolean) => {
      const pool = visible.filter((i) => !busy[i] && (current[i] !== null) === filled);
      return pool.length ? pool[Math.floor(Math.random() * pool.length)] : -1;
    };

    // Load every still, in a shuffled order; each one flips into an empty
    // tile as it arrives, so the board fills as the count climbs.
    const signals: IntroSignals = { fonts: false, stills: 0 };
    document.fonts?.ready.then(() => (signals.fonts = true));
    const loaded: number[] = [];
    const order = images.map((_, i) => i).sort(() => Math.random() - 0.5);
    const loaders = order.map((index) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (stageRef.current === "leaving" || stageRef.current === "gone") return;
        loaded.push(index);
        signals.stills = loaded.length / images.length;
        const cell = pickCell(false);
        if (cell >= 0) flip(cell, { url: images[index].src }, index);
      };
      img.src = images[index].src;
      return img;
    });

    // On Home the closing wave assembles the reel's first frame; fetch it now.
    const reelVideo = document.querySelector<HTMLVideoElement>(".reel-media video");
    const poster = reelVideo?.getAttribute("poster");
    if (poster) new Image().src = poster;

    const endFaces = (): Face[] => {
      if (!reelVideo || !poster) return cells.map(() => null);
      const [w, h] = (reelVideo.style.aspectRatio || "16 / 9").split("/").map(Number);
      const frame = reelVideo.getBoundingClientRect();
      const box = containRect(frame.width, frame.height, w / h || 16 / 9);
      return cells.map((cell) => {
        const r = cell.getBoundingClientRect();
        return {
          url: poster,
          size: `${box.w}px ${box.h}px`,
          position: `${frame.left + box.x - r.left}px ${frame.top + box.y - r.top}px`,
        };
      });
    };

    const finish = () => {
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
      // Let any flip in flight land at once, so every tile is free for the wave.
      running.forEach((tl) => tl.progress(1));

      gsap.to(el.querySelectorAll(".loader-top, .loader-foot, .loader-bar"), { autoAlpha: 0, duration: 0.3 });
      gsap.to(hole, { scale: 1, autoAlpha: 0, duration: fast ? 0.4 : 0.8, ease: "power2.inOut" });

      const faces = endFaces();
      const boxes = visible.map((i) => cells[i].getBoundingClientRect());
      const w = boxes[0]?.width || 1;
      const h = boxes[0]?.height || 1;
      const cols = Math.max(...boxes.map((b) => Math.round(b.left / w))) + 1;
      const rows = Math.max(...boxes.map((b) => Math.round(b.top / h))) + 1;
      const spread = fast ? 0.35 : 0.8;
      const start = fast ? 0.1 : 0.35;
      let last = 0;
      visible.forEach((i, k) => {
        const delay = start + waveDelay(Math.round(boxes[k].left / w), Math.round(boxes[k].top / h), cols, rows, spread);
        flip(i, faces[i], -1, delay, fast);
        last = Math.max(last, delay + (fast ? 0.34 : 0.48));
      });
      gsap.to(el, { autoAlpha: 0, duration: 0.5, ease: "power2.out", delay: last + 0.25, onComplete: finish });
    };

    if (reduced) gsap.set(hole, { scale: 1, autoAlpha: 1 });

    const begin = performance.now();
    let last = begin;
    let shown = 0;
    let raf = 0;
    let heldAt = 0;
    let sinceFlip = 0;

    const frame = (now: number) => {
      const elapsed = now - begin;
      const dt = now - last;
      last = now;
      shown = displayProgress(shown, targetProgress(signals, elapsed), dt, elapsed);
      const whole = Math.floor(shown);
      if (count.current) count.current.textContent = String(whole).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${shown / 100})`;

      if (!reduced) {
        gsap.set(hole, { scale: wordScale(shown) });
        // The board keeps turning over: one more flip every so often, more
        // often the further the count has got.
        sinceFlip += dt;
        const every = flipEvery(shown);
        while (sinceFlip >= every) {
          sinceFlip -= every;
          const cell = pickCell(true);
          const next = pickNext(loaded, new Set(showing), Math.random);
          if (cell >= 0 && next >= 0) flip(cell, { url: images[next].src }, next);
        }
      }

      if (whole >= 100 && stageRef.current === "loading") {
        go("holding");
        heldAt = now;
      }
      if (stageRef.current === "holding" && now - heldAt > HOLD_MS) {
        closing.current(false);
        return;
      }
      if (stageRef.current === "leaving" || stageRef.current === "gone") return;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closing.current(true);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(lenisRetry);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", centreWord);
      loaders.forEach((img) => (img.onload = null));
      running.forEach((tl) => tl.kill());
    };
  }, [go, images]);

  if (stage === "gone") return null;

  return (
    <div ref={root} className="loader" role="status" aria-label="Loading">
      <div className="loader-board" aria-hidden="true">
        {Array.from({ length: CELLS }, (_, i) => (
          <div key={i} className="flap">
            <div className="flap-half flap-top">
              <div className="flap-face" />
            </div>
            <div className="flap-half flap-bottom">
              <div className="flap-face" />
            </div>
            <div className="flap-half flap-top flap-leaf">
              <div className="flap-face" />
              <span className="flap-shade" />
            </div>
            <div className="flap-half flap-bottom flap-leaf">
              <div className="flap-face" />
              <span className="flap-shade" />
            </div>
          </div>
        ))}
      </div>

      {/* MANDO: a black layer with the letters cut out. Not quite black outside
          them, so the board still flickers faintly in the dark. */}
      <div ref={word} className="loader-word" aria-hidden="true">
        <svg>
          <defs>
            <mask id="loader-word-mask">
              <rect width="100%" height="100%" fill="#f6f6f6" />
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
