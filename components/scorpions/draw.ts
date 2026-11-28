import { solveTwoBone, type V } from "@/lib/scorpion/ik";
import { stepSteer, type Body, type SteerContext } from "@/lib/scorpion/steer";

/**
 * One scorpion, top-down, drawn in canvas from a handful of shapes and solved
 * every frame.
 *
 * Everything below is in units of the scorpion's own length, in its own frame
 * (head toward +x), and moved into the world each frame. Eight legs walk in an
 * alternating tetrapod gait: a foot stays planted on the ground until the body
 * has carried its hip too far past it, then steps forward — but only while the
 * other group is down, so four feet are always on the ground, as on the real
 * animal. The legs themselves are two bones solved with inverse kinematics, so
 * a planted foot stays put while the body walks over it. The tail is five
 * segments that sway and lag; the pincers open and close a little.
 */

type Foot = { at: V; from: V; to: V; t: number; stepping: boolean };

const HIPS: [number, number][] = [
  [0.24, 0.07],
  [0.17, 0.08],
  [0.1, 0.08],
  [0.03, 0.07],
];
const RESTS: [number, number][] = [
  [0.4, 0.3],
  [0.23, 0.36],
  [0.04, 0.36],
  [-0.13, 0.3],
];
const UPPER = 0.15;
const LOWER = 0.18;
// Tetrapod groups: left 0 & 2 with right 1 & 3, then the opposite four.
const GROUP = (side: number, i: number) => ((i + (side < 0 ? 0 : 1)) % 2 === 0 ? 0 : 1);

const INK = "#0a0604";
const RIM = "rgba(199, 123, 62, 0.28)";

export class Scorpion {
  body: Body;
  length: number;
  feet: Foot[] = [];
  phase: number;
  /** Which way the tail arches; some scorpions curl left, some right. */
  curl: 1 | -1;

  constructor(body: Body, length: number, phase: number) {
    this.body = body;
    this.length = length;
    this.phase = phase;
    this.curl = Math.floor(phase * 7) % 2 === 0 ? 1 : -1;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const rest = this.world(RESTS[i][0], RESTS[i][1] * side);
        this.feet.push({ at: rest, from: rest, to: rest, t: 1, stepping: false });
      }
    }
  }

  /** A point in the scorpion's own frame, in world pixels. */
  world(x: number, y: number): V {
    const { pos, heading } = this.body;
    const c = Math.cos(heading);
    const s = Math.sin(heading);
    const L = this.length;
    return { x: pos.x + (x * c - y * s) * L, y: pos.y + (x * s + y * c) * L };
  }

  update(ctx: SteerContext) {
    this.body = stepSteer(this.body, ctx);
    const { speed, heading } = this.body;
    const lead = { x: Math.cos(heading) * speed * 0.1, y: Math.sin(heading) * speed * 0.1 };
    const threshold = this.length * 0.11;
    const stepTime = Math.max(0.05, 0.13 - speed / 3500);
    const reach = (UPPER + LOWER) * this.length;

    const stepping = [false, false];
    this.feet.forEach((f, k) => {
      if (f.stepping) stepping[GROUP(k < 4 ? -1 : 1, k % 4)] = true;
    });

    this.feet.forEach((f, k) => {
      const side = k < 4 ? -1 : 1;
      const i = k % 4;
      const group = GROUP(side, i);
      const rest = this.world(RESTS[i][0], RESTS[i][1] * side);
      const hip = this.world(HIPS[i][0], HIPS[i][1] * side);

      if (f.stepping) {
        f.t = Math.min(1, f.t + ctx.dt / stepTime);
        const e = f.t * f.t * (3 - 2 * f.t);
        f.at = { x: f.from.x + (f.to.x - f.from.x) * e, y: f.from.y + (f.to.y - f.from.y) * e };
        if (f.t >= 1) f.stepping = false;
        return;
      }

      const far = Math.hypot(f.at.x - rest.x, f.at.y - rest.y);
      const stranded = Math.hypot(f.at.x - hip.x, f.at.y - hip.y) > reach * 1.25;
      if (stranded) {
        f.at = rest;
        return;
      }
      if (far > threshold && !stepping[1 - group]) {
        f.stepping = true;
        f.t = 0;
        f.from = f.at;
        f.to = { x: rest.x + lead.x, y: rest.y + lead.y };
        stepping[group] = true;
      }
    });
  }

  /** A soft pool of shade under the body, offset as if lit from above. */
  drawShadow(g: CanvasRenderingContext2D) {
    const L = this.length;
    const c = this.world(0.05, 0);
    const x = c.x + L * 0.04;
    const y = c.y + L * 0.08;
    const r = L * 0.42;
    const shade = g.createRadialGradient(x, y, 0, x, y, r);
    shade.addColorStop(0, "rgba(0, 0, 0, 0.42)");
    shade.addColorStop(1, "rgba(0, 0, 0, 0)");
    g.fillStyle = shade;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  draw(g: CanvasRenderingContext2D, time: number) {
    const L = this.length;
    const t = time + this.phase;

    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = INK;
    g.fillStyle = INK;

    // Legs: hip to knee to foot, knees bowed outward.
    g.lineWidth = L * 0.03;
    this.feet.forEach((f, k) => {
      const side = k < 4 ? -1 : 1;
      const i = k % 4;
      const hip = this.world(HIPS[i][0], HIPS[i][1] * side);
      const a = solveTwoBone(hip, f.at, UPPER * L, LOWER * L, 1);
      const b = solveTwoBone(hip, f.at, UPPER * L, LOWER * L, -1);
      const centre = this.world(HIPS[i][0], 0);
      const knee =
        Math.hypot(a.knee.x - centre.x, a.knee.y - centre.y) >
        Math.hypot(b.knee.x - centre.x, b.knee.y - centre.y)
          ? a
          : b;
      g.beginPath();
      g.moveTo(hip.x, hip.y);
      g.lineTo(knee.knee.x, knee.knee.y);
      g.lineTo(knee.foot.x, knee.foot.y);
      g.stroke();
    });

    // Tail: five segments arching back over itself to one side, the way a
    // scorpion carries it, and swaying a little as it walks.
    let p = this.world(-0.2, 0);
    let angle = this.body.heading + Math.PI;
    const sway = Math.sin(t * 1.7) * 0.12;
    for (let s = 0; s < 5; s++) {
      angle += this.curl * (0.2 + s * 0.07) + sway + Math.sin(t * 2.3 + s * 0.7) * 0.03;
      const next = {
        x: p.x + Math.cos(angle) * L * 0.078,
        y: p.y + Math.sin(angle) * L * 0.078,
      };
      g.lineWidth = L * (0.07 - s * 0.007);
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(next.x, next.y);
      g.stroke();
      p = next;
    }
    // The bulb and the stinger hooking back.
    g.beginPath();
    g.ellipse(p.x, p.y, L * 0.04, L * 0.03, angle, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = L * 0.014;
    g.beginPath();
    g.moveTo(p.x + Math.cos(angle) * L * 0.03, p.y + Math.sin(angle) * L * 0.03);
    g.quadraticCurveTo(
      p.x + Math.cos(angle + 0.9) * L * 0.07,
      p.y + Math.sin(angle + 0.9) * L * 0.07,
      p.x + Math.cos(angle + 2.2) * L * 0.05,
      p.y + Math.sin(angle + 2.2) * L * 0.05
    );
    g.stroke();

    // Abdomen and carapace.
    const body = (x: number, rx: number, ry: number) => {
      const c = this.world(x, 0);
      g.beginPath();
      g.ellipse(c.x, c.y, rx * L, ry * L, this.body.heading, 0, Math.PI * 2);
      g.fill();
    };
    body(-0.05, 0.17, 0.105);
    body(0.19, 0.115, 0.09);

    // Segment lines across the back, the only light on the animal.
    g.strokeStyle = RIM;
    g.lineWidth = Math.max(0.6, L * 0.004);
    for (const x of [-0.16, -0.09, -0.02, 0.05]) {
      const a = this.world(x, -0.085);
      const b = this.world(x + 0.01, 0);
      const c = this.world(x, 0.085);
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.quadraticCurveTo(b.x, b.y, c.x, c.y);
      g.stroke();
    }
    g.strokeStyle = INK;

    // Pincers: a thick arm folded at the elbow, and a heavy claw on the end
    // that opens and closes.
    const pinch = 0.16 + Math.sin(t * 2.6) * 0.1;
    for (const side of [-1, 1]) {
      const shoulder = this.world(0.28, 0.06 * side);
      const elbow = this.world(0.37, 0.21 * side);
      const wrist = this.world(0.5, 0.2 * side);
      g.lineWidth = L * 0.048;
      g.beginPath();
      g.moveTo(shoulder.x, shoulder.y);
      g.lineTo(elbow.x, elbow.y);
      g.lineTo(wrist.x, wrist.y);
      g.stroke();
      const claw = this.world(0.6, 0.18 * side);
      const aim = this.body.heading - side * 0.18;
      g.beginPath();
      g.ellipse(claw.x, claw.y, L * 0.105, L * 0.062, aim, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = L * 0.03;
      for (const finger of [-1, 1]) {
        const base = this.world(0.69, (0.18 + finger * 0.025) * side);
        const dir = aim + finger * side * pinch;
        g.beginPath();
        g.moveTo(base.x, base.y);
        g.lineTo(base.x + Math.cos(dir) * L * 0.075, base.y + Math.sin(dir) * L * 0.075);
        g.stroke();
      }
    }
  }
}
