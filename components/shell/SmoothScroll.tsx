"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useSyncExternalStore } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";

/*
 * The live Lenis instance, held outside React.
 *
 * It is created in an effect (it needs the window) and read from several
 * places that are not this component's children in any useful sense — the
 * page transition resets scroll through it, the loader pauses it. A tiny
 * external store lets any of them subscribe without a context provider and
 * without a state update inside the effect that creates it.
 */
let current: Lenis | null = null;
const listeners = new Set<() => void>();

const publish = (lenis: Lenis | null) => {
  current = lenis;
  listeners.forEach((notify) => notify());
};

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

/** The page's Lenis, or null before mount and whenever native scroll is in use. */
export const useLenis = () =>
  useSyncExternalStore(subscribe, () => current, () => null);

/** The same, outside React (event handlers, GSAP callbacks). */
export const getLenis = () => current;

/**
 * Weighted scrolling for the whole site.
 *
 * Lenis runs off GSAP's ticker rather than its own requestAnimationFrame, so
 * the scroll position and every ScrollTrigger (the pinned labels, the journal's
 * drift) advance on the same frame and never disagree by one. Lag smoothing is
 * off because a scroll that catches up after a dropped frame reads as a jump.
 *
 * Touch devices keep native scrolling — Lenis's default — since a phone's own
 * momentum is already what people expect. Visitors who ask for reduced motion
 * get native scrolling everywhere: no Lenis instance is created at all.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const instance = new Lenis({ autoRaf: false, lerp: 0.085, anchors: true });
    instance.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    publish(instance);

    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      publish(null);
    };
  }, []);

  return children;
}
