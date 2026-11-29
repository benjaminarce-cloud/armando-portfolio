"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { getLenis } from "@/components/shell/SmoothScroll";
import { gsap, prefersReducedMotion, ScrollTrigger, SplitText } from "@/lib/gsap";
import { nextWipePhase, popCovers, type WipeEvent, type WipePhase } from "@/lib/wipe";

const TransitionContext = createContext<{ go: (href: string) => void }>({ go: () => {} });

/** Navigate with the page fade. */
export const useTransitionRouter = () => useContext(TransitionContext);

/** What leaves and arrives: the page and its foot. The nav never moves. */
const PAGE = ["main", ".footer"];
const OUT = 0.28;
const IN = 0.7;

const page = () => PAGE.map((s) => document.querySelector<HTMLElement>(s)).filter((el) => el !== null);

/**
 * The page-to-page transition. The nav stays exactly where it is — it is the
 * frame, and a frame that blinks reads as a fault — while the page under it
 * fades out, the route changes, and the new page fades up with a short rise,
 * its big title coming up letter by letter out of its own line.
 *
 * Scroll is reset while the page is hidden (smooth scroll included) — except
 * on back and forward, which keep the position the browser restores — and
 * every ScrollTrigger is re-measured against the new page before it shows, so
 * the pinned reel never measures a page that has gone. A link to an anchor on
 * another page lands on the anchor, not the top.
 *
 * Reduced motion gets a 150ms cross-fade with no movement. If a route somehow
 * never changes after the fade-out (a cancelled navigation), the page comes
 * back anyway after a second rather than staying blank.
 */
export default function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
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

    const reveal = () => {
      // A link clicked while this page was settling has already started the
      // next fade-out; revealing now would fight it.
      if (phase.current !== "uncovering") return;
      const els = page();
      gsap.killTweensOf(els);
      const done = () => send("uncovered");
      if (prefersReducedMotion()) {
        gsap.to(els, { autoAlpha: 1, duration: 0.15, clearProps: "opacity,visibility", onComplete: done });
        return;
      }
      gsap.fromTo(
        els,
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: IN, ease: "power3.out", clearProps: "opacity,visibility,transform", onComplete: done }
      );
      const title = document.querySelector<HTMLElement>("main .page-title");
      if (title) {
        SplitText.create(title, {
          type: "chars",
          mask: "chars",
          onSplit: (self) =>
            gsap.from(self.chars, {
              yPercent: 105,
              duration: 0.9,
              ease: "power4.out",
              stagger: 0.04,
              onComplete: () => self.revert(),
            }),
        });
      }
    };

    if (restore || !target) {
      reveal();
      return;
    }

    // An anchor on the new page. For the first few frames after the route
    // commits, ScrollTrigger is still re-measuring — the pinned reel's spacer
    // is briefly missing and the page is shorter — so a single jump lands
    // short. Keep the page hidden and re-aim each frame until the anchor holds
    // still at the top, then reveal; any correction happens out of sight.
    let frames = 0;
    let steady = 0;
    const aim = () => {
      if (phase.current !== "uncovering") return;
      const anchor = document.querySelector<HTMLElement>(target);
      if (!anchor) return reveal();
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
      if (steady >= 3 || frames > 60) reveal();
      else requestAnimationFrame(aim);
    };
    requestAnimationFrame(aim);
  }, []);

  const go = useCallback(
    (href: string) => {
      const before = phase.current;
      if (send("click") !== "covering" || before === "covering") return;

      const at = href.indexOf("#");
      hash.current = at >= 0 ? href.slice(at) : "";
      getLenis()?.stop();
      const els = page();
      gsap.killTweensOf(els);

      const arrive = () => {
        send("covered");
        router.push(href, { scroll: false });
        fallback.current = setTimeout(() => {
          if (send("routeChanged") === "uncovering") uncover();
        }, 1000);
      };

      if (prefersReducedMotion()) {
        gsap.to(els, { autoAlpha: 0, duration: 0.15, onComplete: arrive });
      } else {
        gsap.to(els, { autoAlpha: 0, y: -12, duration: OUT, ease: "power2.in", onComplete: arrive });
      }
    },
    [router, uncover]
  );

  // The new page has rendered while the old one was hidden.
  useEffect(() => {
    shown.current = pathname;
    if (phase.current === "covered") send("routeChanged");
    if (phase.current === "uncovering") uncover();
  }, [pathname, uncover]);

  // Back and forward: the browser has already swapped the page, so it is
  // hidden at once and only fades up.
  useEffect(() => {
    const onPop = () => {
      if (!popCovers(shown.current, window.location.pathname)) return;
      send("pop");
      hash.current = "";
      restoring.current = true;
      const els = page();
      gsap.killTweensOf(els);
      gsap.set(els, { autoAlpha: 0 });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return <TransitionContext.Provider value={{ go }}>{children}</TransitionContext.Provider>;
}
