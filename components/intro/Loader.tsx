"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Mark from "@/components/scorpions/Mark";
import { getLenis } from "@/components/shell/SmoothScroll";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import {
  displayProgress,
  INTRO_KEY,
  loaderShouldRun,
  targetProgress,
  type IntroSignals,
} from "@/lib/intro";

type Stage = "loading" | "holding" | "lifting" | "gone";

/** How long the opener rests on 100 before it lifts. */
const HOLD_MS = 280;

/**
 * Whether the <head> script found the opener already played this visit, as it
 * stood when the page loaded. Captured once: the opener never marks the
 * document itself (that would hide it mid-lift), and nothing after load should
 * change the answer. The server always says "not yet".
 */
let seenAtLoad: boolean | undefined;
const useSeen = () =>
  useSyncExternalStore(
    () => () => {},
    () => (seenAtLoad ??= document.documentElement.dataset.intro === "seen"),
    () => false
  );

/**
 * The opener: black, the mark in the middle, MANDO and a count from 000 to 100
 * along the foot over a thin red line — then the whole panel slides up and away.
 *
 * It is in the server HTML so it is the first thing painted — there is no
 * flash of the page before it. A script in <head> marks the document once the
 * opener has played this visit, and CSS hides it before first paint; this
 * component then removes itself. It plays on whichever page a visit starts on
 * and reveals that page, not home.
 *
 * The count is driven by requestAnimationFrame writing straight to the DOM, so
 * React does not re-render sixty times a second for a number. Skip (or Esc)
 * goes straight to the lift. Reduced motion keeps the count and ends on a fade.
 */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const seen = useSeen();
  const [stage, setStage] = useState<Stage>("loading");
  const stageRef = useRef<Stage>("loading");

  const go = useCallback((next: Stage) => {
    stageRef.current = next;
    setStage(next);
  }, []);

  const lift = useCallback(() => {
    const el = root.current;
    if (!el || stageRef.current === "lifting" || stageRef.current === "gone") return;
    go("lifting");
    // Remembered for the rest of the visit. The <head> script reads it on the
    // next full load; nothing on this page reads it again.
    try {
      sessionStorage.setItem(INTRO_KEY, "seen");
    } catch {}

    const finish = () => {
      document.body.style.overflow = "";
      getLenis()?.start();
      go("gone");
      // The home reel waits for this before it starts its first film.
      window.dispatchEvent(new Event("mando:intro-done"));
    };
    if (prefersReducedMotion()) {
      gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: finish });
    } else {
      gsap.to(el, { yPercent: -100, duration: 0.9, ease: "expo.inOut", onComplete: finish });
    }
  }, [go]);

  useEffect(() => {
    let storage: Storage | null = null;
    try {
      storage = sessionStorage;
    } catch {}
    if (seen || !loaderShouldRun(storage)) return;

    document.body.style.overflow = "hidden";
    const stopLenis = () => getLenis()?.stop();
    stopLenis();
    const lenisRetry = setTimeout(stopLenis, 50);

    const signals: IntroSignals = { fonts: false, poster: false, video: false };
    document.fonts?.ready.then(() => (signals.fonts = true));
    const onLoad = () => (signals.poster = true);
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    // On Home, the first film of the reel; elsewhere there is nothing to wait on.
    const reel = document.querySelector<HTMLVideoElement>(".reel-media video");
    const onReel = () => (signals.video = true);
    if (!reel || reel.readyState >= 3) onReel();
    else reel.addEventListener("canplay", onReel, { once: true });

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

      if (whole >= 100 && stageRef.current === "loading") {
        go("holding");
        heldAt = now;
      }
      if (stageRef.current === "holding" && now - heldAt > HOLD_MS) {
        lift();
        return;
      }
      if (stageRef.current === "lifting" || stageRef.current === "gone") return;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") lift();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(lenisRetry);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("load", onLoad);
      reel?.removeEventListener("canplay", onReel);
    };
  }, [go, lift, seen]);

  if (seen || stage === "gone") return null;

  return (
    <div ref={root} className="loader" role="status" aria-label="Loading">
      <div className="frame loader-top">
        <span className="meta">Armando Aguilar — Videographer, editor, photographer</span>
        <button type="button" className="loader-skip" onClick={lift}>
          Skip
        </button>
      </div>

      <div className="loader-center" aria-hidden="true">
        <Mark size={44} />
      </div>

      <div className="frame loader-foot" aria-hidden="true">
        <span className="loader-word display">Mando</span>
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
