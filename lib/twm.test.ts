import { describe, expect, it } from "vitest";
import { journal } from "@/lib/bts";
import { clients, projectsFor } from "@/lib/clients";
import { clipBySlug, clips, clipSources } from "@/lib/clips";
import { PHOTO_MANIFEST } from "@/lib/photo-manifest";
import { projectBySlug } from "@/lib/projects";
import { aspect, ratioOf } from "@/lib/ratio";

describe("clients", () => {
  it("lists NCAA where Blenders was, then FIFA, in the agreed order", () => {
    expect(clients.map((c) => c.label)).toEqual([
      "SDSU Basketball",
      "NFL",
      "Cash App",
      "Kendra Scott",
      "Redken",
      "NASCAR",
      "NCAA",
      "FIFA",
      "SDSU Athletics",
      "Also",
    ]);
  });

  it("files the golf championships under NCAA and Blenders under Also", () => {
    expect(projectsFor("ncaa").map((p) => p.slug)).toContain("ncaa-golf");
    expect(projectsFor("also").map((p) => p.slug)).toContain("chase");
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

  it("crops the '24–25 season trailer out of the bars it sits in, now that it is a tile of its own", () => {
    // Measured with ffmpeg cropdetect: a 1424×1072 picture inside 1920×1080.
    const { src, poster } = clipSources(clipBySlug("season-trailer-2425"));
    for (const url of [src, poster]) expect(url).toContain("c_crop,w_0.7417,h_0.9926,g_center/");
    expect(clipBySlug("season-trailer-2425").ratio).toBe("89:67");
  });

  it("crops the Offseason Recap to exactly the 4:3 picture inside its 4:5 frame", () => {
    // Measured with ffmpeg cropdetect over the whole film: a 1384×1036 picture
    // at 76,442 inside 1536×1920. Cloudinary reads relative crops to two
    // decimals only, so the old x_0.0528 landed at 0.05 and the box sat low
    // and ran past the picture, leaving black on the right and bottom. These
    // two-decimal values land within a pixel of the picture on every side.
    const { src, poster, preview } = clipSources(clipBySlug("offszn-recap"));
    for (const url of [src, poster, preview!]) expect(url).toContain("c_crop,x_0.05,y_0.23,w_0.9,h_0.54/");
    expect(clipBySlug("offszn-recap").ratio).toBe("4:3");
  });

  it("declares NM State Pregame at the shape Cloudinary actually delivers", () => {
    // w_0.8854 is read as 0.88: the film comes out 1688×1440, not 1700×1440.
    expect(clipSources(clipBySlug("nm-state-pregame")).src).toContain("c_crop,w_0.88,h_1.0,g_center/");
    expect(clipBySlug("nm-state-pregame").ratio).toBe("211:180");
  });

  it("ships the Maryland Recap whole, at the 4:3 he exported, not cut to 16:9", () => {
    // It opens on full 4:3 shots before going letterboxed; a 16:9 cut took a
    // quarter of the opening away ("stretched to fit").
    expect(clipBySlug("maryland-recap").ratio).toBe("4:3");
    expect(clipBySlug("maryland-recap").crop).toBeUndefined();
  });

  it("asks for the re-uploaded Maryland files by version, so no browser keeps the old cut", () => {
    const { src, preview, poster } = clipSources(clipBySlug("maryland-recap"));
    expect(src).toContain("/f_auto,q_auto:best/v1796172404/mando/maryland-recap.mp4");
    expect(preview).toContain("/v1796172353/mando/maryland-recap-preview.mp4");
    expect(poster).toContain("/v1796172351/mando/maryland-recap-poster.jpg");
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
