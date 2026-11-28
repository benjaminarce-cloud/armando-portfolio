import { describe, expect, it } from "vitest";
import { solveTwoBone, type V } from "@/lib/scorpion/ik";
import { FLEE_RADIUS, stepSteer, type Body } from "@/lib/scorpion/steer";

const dist = (p: V, q: V) => Math.hypot(p.x - q.x, p.y - q.y);
const cross = (o: V, a: V, b: V) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

describe("solveTwoBone", () => {
  const hip = { x: 10, y: 20 };

  it("reaches a target within reach with both bones at their lengths", () => {
    const target = { x: 40, y: 35 };
    const { knee, foot } = solveTwoBone(hip, target, 22, 20, 1);
    expect(dist(hip, knee)).toBeCloseTo(22, 6);
    expect(dist(knee, foot)).toBeCloseTo(20, 6);
    expect(foot.x).toBeCloseTo(target.x, 6);
    expect(foot.y).toBeCloseTo(target.y, 6);
  });

  it("straightens toward a target out of reach", () => {
    const target = { x: 110, y: 20 };
    const { foot } = solveTwoBone(hip, target, 22, 20, 1);
    expect(dist(hip, foot)).toBeCloseTo(42, 6);
    expect(foot.y).toBeCloseTo(20, 6);
    expect(foot.x).toBeGreaterThan(hip.x);
  });

  it("bends the knee to the side it is told", () => {
    const target = { x: 40, y: 35 };
    const a = solveTwoBone(hip, target, 22, 20, 1).knee;
    const b = solveTwoBone(hip, target, 22, 20, -1).knee;
    expect(Math.sign(cross(hip, target, a))).toBe(-Math.sign(cross(hip, target, b)));
  });
});

const bounds = { w: 1000, h: 600 };
const rand = () => 0.5;
const at = (x: number, y: number, heading = 0): Body => ({
  pos: { x, y },
  heading,
  speed: 40,
  gone: false,
});

describe("stepSteer", () => {
  it("runs from a cursor that comes close", () => {
    const pointer = { x: 500, y: 300 };
    let s = at(560, 300, Math.PI); // facing the cursor, 60px away
    expect(dist(s.pos, pointer)).toBeLessThan(FLEE_RADIUS);
    const before = dist(s.pos, pointer);
    for (let i = 0; i < 20; i++) s = stepSteer(s, { mode: "wander", pointer, bounds, dt: 1 / 60, rand });
    expect(dist(s.pos, pointer)).toBeGreaterThan(before);
  });

  it("scatters off the screen and reports itself gone", () => {
    let s = at(520, 280);
    for (let i = 0; i < 400 && !s.gone; i++) {
      s = stepSteer(s, { mode: "scatter", pointer: null, bounds, dt: 1 / 60, rand });
    }
    expect(s.gone).toBe(true);
    const outside =
      s.pos.x < 0 || s.pos.x > bounds.w || s.pos.y < 0 || s.pos.y > bounds.h;
    expect(outside).toBe(true);
  });

  it("stays on screen while wandering", () => {
    let s = at(980, 300, 0); // at the right edge, heading out
    for (let i = 0; i < 600; i++) s = stepSteer(s, { mode: "wander", pointer: null, bounds, dt: 1 / 60, rand });
    expect(s.pos.x).toBeLessThan(bounds.w + 40);
    expect(s.gone).toBe(false);
  });
});
