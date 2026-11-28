"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { getLenis } from "@/components/shell/SmoothScroll";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";
import { nextWipePhase, popCovers, type WipeEvent, type WipePhase } from "@/lib/wipe";

const TransitionContext = createContext<{ go: (href: string) => void }>({ go: () => {} });

/** Navigate with the dune wipe. */
export const useTransitionRouter = () => useContext(TransitionContext);

// The overlay is 160vw wide: a dune edge 30vw deep on either side of a solid
// 100vw middle. These are its x positions, in vw, for each state.
const OFF_RIGHT = 100;
const COVERING = -30;
const OFF_LEFT = -160;
const SWEEP = 0.5;

const vw = (n: number) => (n * window.innerWidth) / 100;

/**
 * The page-to-page transition: a dune sweeps in from the right, the route
 * changes behind it, and it carries on off to the left.
 *
 * The overlay lives in the root layout, so it survives the route change it is
 * covering. Scroll is reset under it (smooth scroll included) — except on back
 * and forward, which keep the position the browser restores — and every
 * ScrollTrigger is re-measured against the new page before the dune leaves, so
 * the pinned labels never measure a page that has gone. A link to an anchor on
 * another page lands on the anchor, not the top.
 *
 * Reduced motion gets a 150ms fade instead of the sweep. If a route somehow
 * never changes after the cover (a cancelled navigation), the dune leaves
 * anyway after a second rather than sitting over the page.
 */
export default function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const phase = useRef<WipePhase>("idle");
  const hash = useRef<string>("");
  const fallback = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Back and forward keep the scroll position the browser restores.
  const restoring = useRef(false);
  // The route on screen, to tell a back/forward between pages from one between
  // anchors on the same page.
  const shown = useRef(pathname);

  const send = (event: WipeEvent) => {
    phase.current = nextWipePhase(phase.current, event);
    return phase.current;
  };

  const uncover = useCallback(() => {
    const el = overlay.current;
    if (!el) return;
    if (fallback.current) clearTimeout(fallback.current);

    const lenis = getLenis();
    const restore = restoring.current;
    const target = hash.current;
    restoring.current = false;
    hash.current = "";

    if (!restore) {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo(0, 0);
    }
    ScrollTrigger.refresh();
    lenis?.start();

    const sweepOff = () => {
      // A link clicked while this page was settling has already started the
      // next cover; sweeping off now would kill it mid-way.
      if (phase.current !== "uncovering") return;
      gsap.killTweensOf(el);
      const done = () => {
        send("uncovered");
        gsap.set(el, { x: vw(OFF_RIGHT), autoAlpha: 0 });
      };
      if (prefersReducedMotion()) {
        gsap.to(el, { autoAlpha: 0, duration: 0.15, onComplete: done });
      } else {
        gsap.to(el, { x: vw(OFF_LEFT), duration: SWEEP, ease: "power3.inOut", onComplete: done });
      }
    };

    if (restore || !target) {
      sweepOff();
      return;
    }

    // An anchor on the new page. For the first few frames after the route
    // commits, ScrollTrigger is still re-measuring — pins and split labels are
    // briefly reverted and the page is shorter — so a single jump lands short.
    // Keep the dune down and re-aim each frame until the anchor holds still at
    // the top, then sweep off; any correction happens under the cover.
    let frames = 0;
    let steady = 0;
    const aim = () => {
      if (phase.current !== "uncovering") return;
      const anchor = document.querySelector<HTMLElement>(target);
      if (!anchor) return sweepOff();
      const off = anchor.getBoundingClientRect().top - 96;
      if (Math.abs(off) > 2) {
        steady = 0;
        const top = window.scrollY + off;
        if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
        else window.scrollTo(0, top);
        ScrollTrigger.update();
      } else {
        steady += 1;
      }
      frames += 1;
      if (steady >= 3 || frames > 60) sweepOff();
      else requestAnimationFrame(aim);
    };
    requestAnimationFrame(aim);
  }, []);

  const go = useCallback(
    (href: string) => {
      const el = overlay.current;
      if (!el) {
        router.push(href);
        return;
      }
      const before = phase.current;
      if (send("click") !== "covering" || before === "covering") return;

      const at = href.indexOf("#");
      hash.current = at >= 0 ? href.slice(at) : "";
      getLenis()?.stop();
      gsap.killTweensOf(el);

      const arrive = () => {
        send("covered");
        router.push(href, { scroll: false });
        fallback.current = setTimeout(() => {
          if (send("routeChanged") === "uncovering") uncover();
        }, 1000);
      };

      if (prefersReducedMotion()) {
        gsap.set(el, { x: vw(COVERING) });
        gsap.to(el, { autoAlpha: 1, duration: 0.15, onComplete: arrive });
      } else {
        gsap.set(el, { autoAlpha: 1, x: vw(OFF_RIGHT) });
        gsap.to(el, { x: vw(COVERING), duration: SWEEP, ease: "power3.inOut", onComplete: arrive });
      }
    },
    [router, uncover]
  );

  // The new page has rendered under the dune.
  useEffect(() => {
    shown.current = pathname;
    if (phase.current === "covered") send("routeChanged");
    if (phase.current === "uncovering") uncover();
  }, [pathname, uncover]);

  // Back and forward: the browser has already swapped the page, so the dune
  // appears over it at once and only sweeps off.
  useEffect(() => {
    const onPop = () => {
      const el = overlay.current;
      if (!el || !popCovers(shown.current, window.location.pathname)) return;
      send("pop");
      hash.current = "";
      restoring.current = true;
      gsap.killTweensOf(el);
      gsap.set(el, { autoAlpha: 1, x: vw(COVERING) });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return (
    <TransitionContext.Provider value={{ go }}>
      {children}
      <div ref={overlay} className="wipe" aria-hidden="true">
        <svg viewBox="0 0 160 100" preserveAspectRatio="none">
          <path
            className="wipe-back"
            d="M24 0 C 12 12, 30 24, 16 38 S 28 62, 12 76 S 22 92, 18 100 L 146 100 C 132 88, 150 74, 138 60 S 152 34, 140 22 S 148 6, 144 0 Z"
          />
          <path
            className="wipe-front"
            d="M30 0 C 20 16, 36 28, 24 44 S 34 68, 22 82 S 30 96, 27 100 L 136 100 C 124 84, 140 70, 128 54 S 142 30, 130 16 S 136 4, 134 0 Z"
          />
        </svg>
      </div>
    </TransitionContext.Provider>
  );
}
