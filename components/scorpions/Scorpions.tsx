"use client";

import { useEffect, useRef } from "react";
import { Scorpion } from "@/components/scorpions/draw";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { V } from "@/lib/scorpion/ik";

/**
 * Scorpions on a canvas: they wander, run from the cursor, and scatter on cue.
 *
 * This is the swap point for a Rive scorpion. Anything that renders the same
 * props — a mode, a count, a size range, and a call when they have all left —
 * can replace it without touching the loader or the footer.
 *
 * One canvas for all of them, scaled for the screen's pixel density (capped at
 * 1.5x), driven from GSAP's ticker so it shares a clock with the scroll. Their
 * shadows are one soft gradient each, not a canvas blur: a blurred shadow on
 * every stroke cost 40ms a frame and halved the frame rate. It
 * stops drawing while off screen. Reduced motion gets one still frame, and a
 * scatter that is over at once.
 */
export default function Scorpions({
  mode,
  count = 4,
  scale = [90, 200],
  onGone,
  seed = 1,
}: {
  mode: "wander" | "scatter";
  count?: number;
  /** Smallest and largest length, in px. */
  scale?: [number, number];
  onGone?: () => void;
  seed?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef(mode);
  const goneRef = useRef(onGone);

  useEffect(() => {
    modeRef.current = mode;
    goneRef.current = onGone;
  }, [mode, onGone]);

  // Primitives, so a fresh array from the parent never rebuilds the pack — the
  // switch to "scatter" re-renders the loader, and the scorpions must carry on.
  const [small, large] = scale;

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;

    let s = seed * 9301 + 49297;
    const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      const r = el.getBoundingClientRect();
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
    };
    resize();

    const pack: Scorpion[] = Array.from({ length: count }, (_, i) => {
      const length = small + (large - small) * ((i + 0.5) / count);
      const body = {
        pos: { x: w * (0.12 + 0.76 * rand()), y: h * (0.15 + 0.7 * rand()) },
        heading: rand() * Math.PI * 2,
        speed: 40,
        gone: false,
      };
      return new Scorpion(body, length, rand() * 10);
    });

    let pointer: V | null = null;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => (pointer = null);
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);

    const paint = (time: number) => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      for (const sc of pack) if (!sc.body.gone) sc.drawShadow(g);
      for (const sc of pack) if (!sc.body.gone) sc.draw(g, time);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(el);

    if (prefersReducedMotion()) {
      paint(0);
      return () => {
        ro.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeave);
      };
    }

    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(el);

    let reported = false;
    const tick = (time: number, deltaMs: number) => {
      if (!visible) return;
      const dt = Math.min(0.05, deltaMs / 1000);
      const ctx = { mode: modeRef.current, pointer, bounds: { w, h }, dt, rand };
      for (const sc of pack) sc.update(ctx);
      paint(time);
      if (!reported && modeRef.current === "scatter" && pack.every((sc) => sc.body.gone)) {
        reported = true;
        goneRef.current?.();
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [count, small, large, seed]);

  return <canvas ref={canvas} className="scorpions" aria-hidden="true" />;
}
