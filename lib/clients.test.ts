import { describe, expect, it } from "vitest";
import {
  clientCount,
  clients,
  isNew,
  NEWEST_DROP,
  projectsFor,
} from "@/lib/clients";
import { projects } from "@/lib/projects";

describe("clients", () => {
  it("files every project except the reel under a listed client", () => {
    const ids = new Set(clients.map((c) => c.id));
    const filed = clients.flatMap((c) => projectsFor(c.id).map((p) => p.slug));

    for (const p of projects) {
      expect(ids.has(p.client), `${p.slug} → ${p.client}`).toBe(true);
    }
    expect(filed).not.toContain("reel");
    expect(filed.length).toBe(projects.length - 1);
  });

  it("derives each count from the projects filed under it", () => {
    for (const c of clients) {
      expect(clientCount(c.id)).toBe(projectsFor(c.id).length);
    }
  });

  it("keeps Armando's own four first, in his order", () => {
    expect(clients.map((c) => c.label).slice(0, 4)).toEqual([
      "SDSU Basketball",
      "NFL",
      "Cash App",
      "Kendra Scott",
    ]);
  });

  it("keeps authored order within a client", () => {
    const nfl = projectsFor("nfl").map((p) => p.slug);
    const authored = projects.filter((p) => p.client === "nfl").map((p) => p.slug);
    expect(nfl).toEqual(authored);
  });
});

describe("drops", () => {
  it("names the December drop as the newest", () => {
    expect(NEWEST_DROP).toBe("2026-12");
  });

  it("marks as new only the projects from the newest drop", () => {
    for (const p of projects) {
      expect(isNew(p)).toBe(p.drop === NEWEST_DROP);
    }
    expect(projects.some(isNew)).toBe(true);
  });
});
