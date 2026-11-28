import type { V } from "@/lib/scorpion/ik";

/**
 * How a scorpion decides where to go, one frame at a time.
 *
 * Wandering is a slow amble with a little drift in heading, turned back toward
 * the middle near the edges so it stays on screen. A cursor inside
 * FLEE_RADIUS makes it turn away and run. Scattering — the moment the count
 * hits 100 — sends it straight away from the middle at a sprint until it is
 * off the screen, when it reports itself gone.
 */

export type Body = { pos: V; heading: number; speed: number; gone: boolean };

export type SteerContext = {
  mode: "wander" | "scatter";
  pointer: V | null;
  bounds: { w: number; h: number };
  /** Seconds since the last frame. */
  dt: number;
  rand: () => number;
};

export const FLEE_RADIUS = 160;
const CRUISE = 42;
const FLEE_SPEED = 230;
const SCATTER_SPEED = 420;
const EDGE = 70;
const GONE_MARGIN = 120;

/** Shortest signed angle from a to b. */
const turn = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export function stepSteer(s: Body, ctx: SteerContext): Body {
  const { mode, pointer, bounds, dt, rand } = ctx;
  if (s.gone) return s;

  let heading = s.heading;
  let speed = s.speed;
  const cx = bounds.w / 2;
  const cy = bounds.h / 2;

  if (mode === "scatter") {
    const away = Math.atan2(s.pos.y - cy, s.pos.x - cx);
    heading += turn(heading, away) * Math.min(1, dt * 8);
    speed += (SCATTER_SPEED - speed) * Math.min(1, dt * 4);
  } else {
    const near = pointer && Math.hypot(s.pos.x - pointer.x, s.pos.y - pointer.y) < FLEE_RADIUS;
    if (near && pointer) {
      const away = Math.atan2(s.pos.y - pointer.y, s.pos.x - pointer.x);
      heading += turn(heading, away) * Math.min(1, dt * 12);
      speed += (FLEE_SPEED - speed) * Math.min(1, dt * 6);
    } else {
      heading += (rand() - 0.5) * 1.6 * dt;
      const outside =
        s.pos.x < EDGE || s.pos.x > bounds.w - EDGE || s.pos.y < EDGE || s.pos.y > bounds.h - EDGE;
      if (outside) {
        const home = Math.atan2(cy - s.pos.y, cx - s.pos.x);
        heading += turn(heading, home) * Math.min(1, dt * 2.5);
      }
      speed += (CRUISE - speed) * Math.min(1, dt * 1.5);
    }
  }

  const pos = {
    x: s.pos.x + Math.cos(heading) * speed * dt,
    y: s.pos.y + Math.sin(heading) * speed * dt,
  };
  const gone =
    mode === "scatter" &&
    (pos.x < -GONE_MARGIN || pos.x > bounds.w + GONE_MARGIN || pos.y < -GONE_MARGIN || pos.y > bounds.h + GONE_MARGIN);

  return { pos, heading, speed, gone };
}
