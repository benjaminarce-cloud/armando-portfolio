import { describe, expect, it } from "vitest";
import { journal } from "@/lib/bts";
import { clients, projectsFor } from "@/lib/clients";
import { clipBySlug, clips, clipSources } from "@/lib/clips";
import { featured } from "@/lib/featured";
import { PHOTO_MANIFEST } from "@/lib/photo-manifest";
import { projectBySlug } from "@/lib/projects";
import { aspect, ratioOf } from "@/lib/ratio";

describe("clients", () => {
  it("lists NCAA where Blenders was, in the agreed order", () => {
    expect(clients.map((c) => c.label)).toEqual([
      "SDSU Basketball",
      "NFL",
      "Cash App",
      "Kendra Scott",
      "NASCAR",
      "NCAA",
      "SDSU Athletics",
      "Also",
    ]);
  });

  it("files the golf championships under NCAA and Blenders under Also", () => {
    expect(projectsFor("ncaa").map((p) => p.slug)).toContain("ncaa-golf");
    expect(projectsFor("also").map((p) => p.slug)).toContain("chase");
  });
});

describe("featured", () => {
  it("is the Top 5, in order", () => {
    expect(featured.map((f) => f.project)).toEqual([
      "cash-app",
      "miles-byrd",
      "world-cup-final",
      "ncaa-golf",
      "aztec-season",
    ]);
    expect(featured.map((f) => f.label.toUpperCase())).toEqual([
      "CASH APP",
      "BEYOND THE JERSEY",
      "WORLD CUP",
      "NCAA",
      "MARCH MADNESS",
    ]);
  });

  it("plays a clip that belongs to the project it opens", () => {
    for (const f of featured) {
      const project = projectBySlug(f.project);
      expect(project, f.project).toBeDefined();
      expect(project!.media.some((m) => m.kind === "video" && m.slug === f.clip), f.clip).toBe(true);
      expect(() => clipBySlug(f.clip)).not.toThrow();
    }
  });
});

describe("ratios", () => {
  it("reads a ratio as a number and as a CSS aspect-ratio", () => {
    expect(ratioOf("4:3")).toBeCloseTo(1.3333, 4);
    expect(aspect("85:72")).toBe("85 / 72");
  });

  it("gives every clip a real shape", () => {
    for (const c of clips) expect(ratioOf(c.ratio), c.slug).toBeGreaterThan(0);
  });

  it("records every still at its exact shape, not a rounded class", () => {
    for (const [slug, r] of Object.entries(PHOTO_MANIFEST)) expect(r, slug).toMatch(/^\d+:\d+$/);
    // A 4:3 phone frame that the old manifest rounded to 3:2.
    expect(ratioOf(PHOTO_MANIFEST["bts-img-4739"])).toBeCloseTo(4 / 3, 2);
  });
});

describe("crops", () => {
  it("crops a clip's baked-in bars away from its film, preview and poster", () => {
    const { src, preview, poster } = clipSources(clipBySlug("its-just-basketball"));
    for (const url of [src, preview!, poster]) {
      expect(url).toContain("c_crop,w_0.75,h_1.0,g_center/");
    }
    expect(clipBySlug("its-just-basketball").ratio).toBe("1:1");
  });

  it("leaves clips without bars alone", () => {
    const { src } = clipSources(clipBySlug("cash-app-bait-house"));
    expect(src).not.toContain("c_crop");
  });
});

describe("BTS journal", () => {
  const items = journal.flatMap((c) => c.items);

  it("has every photo's exact shape on record, so no frame falls back to a guessed box", () => {
    const missing = items.filter((i) => i.kind === "photo" && !PHOTO_MANIFEST[i.slug]).map((i) => i.slug);
    expect(missing).toEqual([]);
  });

  it("has every film in the clip list", () => {
    for (const i of items.filter((x) => x.kind === "video")) expect(() => clipBySlug(i.slug)).not.toThrow();
  });

  it("carries no placement hints: frames sit in plain columns, nothing drifts", () => {
    for (const i of items) {
      expect(i).not.toHaveProperty("depth");
      expect(i).not.toHaveProperty("size");
    }
  });
});

describe("people first", () => {
  it("names the two NFL hospital visits by the player, with the place under it", () => {
    expect(projectBySlug("jaelan-phillips")).toMatchObject({ title: "Jaelan Phillips", subject: "Loma Linda" });
    expect(projectBySlug("matthew-stafford")).toMatchObject({ title: "Matthew Stafford", subject: "Miller Children's" });
  });
});
