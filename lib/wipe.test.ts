import { describe, expect, it } from "vitest";
import { nextWipePhase, popCovers, wipeTarget } from "@/lib/wipe";

describe("nextWipePhase", () => {
  it("covers on a click from rest", () => {
    expect(nextWipePhase("idle", "click")).toBe("covering");
  });

  it("holds covered once the dune is across", () => {
    expect(nextWipePhase("covering", "covered")).toBe("covered");
  });

  it("uncovers once the new page has arrived", () => {
    expect(nextWipePhase("covered", "routeChanged")).toBe("uncovering");
  });

  it("comes to rest when the dune has gone", () => {
    expect(nextWipePhase("uncovering", "uncovered")).toBe("idle");
  });

  it("ignores a second click while covering or covered", () => {
    expect(nextWipePhase("covering", "click")).toBe("covering");
    expect(nextWipePhase("covered", "click")).toBe("covered");
  });

  it("starts covering again if a link is clicked while uncovering", () => {
    expect(nextWipePhase("uncovering", "click")).toBe("covering");
  });

  it("only uncovers on back and forward", () => {
    expect(nextWipePhase("idle", "pop")).toBe("uncovering");
    expect(nextWipePhase("covering", "pop")).toBe("uncovering");
  });

  it("does not uncover a page that never changed", () => {
    expect(nextWipePhase("idle", "routeChanged")).toBe("idle");
  });
});

describe("wipeTarget", () => {
  const here = "https://mando.test/work";

  it("wipes to another page on this site", () => {
    expect(wipeTarget("/bts", here)).toBe("/bts");
    expect(wipeTarget("/work#nfl", "https://mando.test/")).toBe("/work#nfl");
  });

  it("leaves same-page anchors and the current page to the browser", () => {
    expect(wipeTarget("#contact", here)).toBeNull();
    expect(wipeTarget("/work#nfl", here)).toBeNull();
    expect(wipeTarget("/work", here)).toBeNull();
  });

  it("leaves other sites to the browser", () => {
    expect(wipeTarget("https://instagram.com/x", here)).toBeNull();
    expect(wipeTarget("mailto:a@b.c", here)).toBeNull();
  });
});

describe("popCovers", () => {
  it("covers when back or forward changes the page", () => {
    expect(popCovers("/bts", "/work")).toBe(true);
  });

  it("leaves the page alone when back or forward only moves between anchors on it", () => {
    // Contact is a hash link on every page: back from /press#contact to /press
    // changes no route, so nothing would ever arrive to uncover a cover.
    expect(popCovers("/press", "/press")).toBe(false);
  });
});
