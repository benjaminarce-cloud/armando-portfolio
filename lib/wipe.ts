/**
 * The page transition, as a small state machine.
 *
 * A click covers the page with a dune; once it is across, the route changes
 * under it; once the new page is there, the dune carries on off the other side.
 * Back and forward skip the cover — the browser has already swapped the page —
 * and only sweep off. Kept apart from the component so the edge cases (a double
 * click, a click mid-sweep, a route that never changes) are tested rather than
 * hoped for.
 */

export type WipePhase = "idle" | "covering" | "covered" | "uncovering";
export type WipeEvent = "click" | "covered" | "routeChanged" | "uncovered" | "pop";

export function nextWipePhase(phase: WipePhase, event: WipeEvent): WipePhase {
  switch (event) {
    case "click":
      return phase === "idle" || phase === "uncovering" ? "covering" : phase;
    case "covered":
      return phase === "covering" ? "covered" : phase;
    case "routeChanged":
      return phase === "covered" ? "uncovering" : phase;
    case "uncovered":
      return phase === "uncovering" ? "idle" : phase;
    case "pop":
      return "uncovering";
  }
}

/**
 * Where a link should wipe to, or null to leave it to the browser: other
 * sites, mail links, anchors on the page you're on, and the page itself all
 * behave as plain links.
 */
export function wipeTarget(href: string, current: string): string | null {
  let to: URL;
  let from: URL;
  try {
    from = new URL(current);
    to = new URL(href, from);
  } catch {
    return null;
  }
  if (to.origin !== from.origin) return null;
  if (to.pathname === from.pathname) return null;
  return `${to.pathname}${to.search}${to.hash}`;
}

/**
 * Whether back or forward should cover the page. Only when the route changes:
 * moving between anchors on one page (Contact is a hash link everywhere) fires
 * popstate too, and a cover then would wait forever for a route that never
 * arrives.
 */
export const popCovers = (fromPath: string, toPath: string) => fromPath !== toPath;
