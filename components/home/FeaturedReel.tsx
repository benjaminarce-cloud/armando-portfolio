"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getLenis } from "@/components/shell/SmoothScroll";
import Link from "@/components/shell/TransitionLink";
import { gsap, prefersReducedMotion, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { aspect } from "@/lib/ratio";
import { activeSlide, barFill, nearestStop, reelPosition, stopFor, streamMode } from "@/lib/reel";
import { useMedia } from "@/lib/useMedia";

export type ReelSlide = {
  project: string;
  label: string;
  context: string;
  year: number;
  ratio: string;
  poster: string;
  stream: string;
  src: string;
};

/** How long a new slide waits before opening its stream, so a fast scroll past it costs nothing. */
const ATTACH_DELAY_MS = 140;

/**
 * The Top 5, full screen, one at a time — the way This Was Major opens.
 *
 * The reel holds the screen while the page scrolls: scrolling moves from one
 * film to the next rather than moving the page, the bars along the foot fill
 * as it goes, and when the scroll stops it settles on the nearest film. After
 * the fifth, the page lets go and carries on to the clients. A bar, or ← and
 * →, scrolls straight to its film.
 *
 * Each film plays at its own shape, fitted to the screen on black, so a 4:3
 * piece is never cut down to fill a widescreen. The name of the piece sits
 * over it in the display face, what it is on the left, the year on the right.
 *
 * Films stream adaptively (HLS) through hls.js wherever the browser has Media
 * Source, natively where it has none (older iPhones), and fall back to the
 * plain mp4 if neither works (lib/reel.ts, streamMode). Only the film on
 * screen has a video element, so the reel never holds more than one stream
 * open. The film loops while it is up; Pause stops it, and reduced motion
 * starts paused.
 */
export default function FeaturedReel({ slides }: { slides: ReelSlide[] }) {
  const scope = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const fill = useRef<(HTMLSpanElement | null)[]>([]);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const count = slides.length;
  // Reduced motion starts paused; a visitor's own choice always wins.
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const paused = userPaused ?? reduced;
  const pausedRef = useRef(paused);

  // The first film buffers under the opener; it starts from the top once the
  // opener has lifted. With no opener on screen it starts at once.
  const [ready, setReady] = useState(false);
  const slide = slides[index];

  useEffect(() => {
    const start = () => setReady(true);
    if (!document.querySelector(".loader")) {
      const id = requestAnimationFrame(start);
      return () => cancelAnimationFrame(id);
    }
    window.addEventListener("mando:intro-done", start, { once: true });
    return () => window.removeEventListener("mando:intro-done", start);
  }, []);

  useEffect(() => {
    const el = video.current;
    if (ready && el && el.currentTime > 0.1) el.currentTime = 0;
  }, [ready]);

  // Pin the reel and let the scroll move through it.
  useGSAP(
    () => {
      const section = scope.current;
      if (!section) return;
      const paint = (progress: number) => {
        const position = reelPosition(progress, count);
        fill.current.forEach((bar, i) => bar && gsap.set(bar, { scaleX: barFill(position, i) }));
        const next = activeSlide(position, count);
        if (next !== indexRef.current) {
          indexRef.current = next;
          setIndex(next);
        }
      };
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${window.innerHeight * (count - 1)}`,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => paint(self.progress),
      });
      trigger.current = st;
      paint(st.progress);

      // When the scroll comes to rest inside the reel, settle on a film.
      const settle = () => {
        if (!st.isActive) return;
        const stop = nearestStop(st.progress, count);
        const y = st.start + stop * (st.end - st.start);
        if (Math.abs(window.scrollY - y) < 2) return;
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(y, { duration: 0.6 });
        else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      };
      ScrollTrigger.addEventListener("scrollEnd", settle);
      return () => {
        ScrollTrigger.removeEventListener("scrollEnd", settle);
        st.kill();
        trigger.current = null;
      };
    },
    { scope, dependencies: [count] }
  );

  /** Scroll to film `i`. */
  const goTo = useCallback(
    (i: number) => {
      const st = trigger.current;
      if (!st) return;
      const target = Math.min(count - 1, Math.max(0, i));
      const y = st.start + stopFor(target, count) * (st.end - st.start);
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { duration: 1 });
      else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    },
    [count]
  );

  // Attach the stream to the one video on screen.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let hls: { destroy: () => void } | null = null;
    let cancelled = false;

    // Every start goes through here, so a reel paused by the visitor (or by
    // reduced motion) never starts itself again.
    const play = () => {
      if (!cancelled && !pausedRef.current) el.play().catch(() => {});
    };
    const fallback = () => {
      if (cancelled) return;
      el.src = slide.src;
      play();
    };
    const native = () => {
      el.src = slide.stream;
      play();
    };

    el.muted = true;
    const attach = setTimeout(() => {
      const mse = typeof window.MediaSource !== "undefined" || "ManagedMediaSource" in window;
      const mode = streamMode({ mse, native: el.canPlayType("application/vnd.apple.mpegurl") });
      if (mode === "mp4") fallback();
      else if (mode === "native") native();
      else {
        import("hls.js")
          .then(({ default: Hls }) => {
            if (cancelled) return;
            if (!Hls.isSupported()) return el.canPlayType("application/vnd.apple.mpegurl") ? native() : fallback();
            const h = new Hls({ capLevelToPlayerSize: true, startLevel: -1 });
            hls = h;
            h.on(Hls.Events.ERROR, (_e, data) => {
              if (data.fatal) {
                h.destroy();
                hls = null;
                fallback();
              }
            });
            h.loadSource(slide.stream);
            h.attachMedia(el);
            play();
          })
          .catch(fallback);
      }
    }, ATTACH_DELAY_MS);

    // Only the native stream failing sends it to the mp4: hls.js reports its
    // own fatal errors above, and a failed mp4 has nowhere further to go.
    const onError = () => {
      if (el.getAttribute("src") === slide.stream) fallback();
    };
    el.addEventListener("error", onError);

    return () => {
      cancelled = true;
      clearTimeout(attach);
      el.removeEventListener("error", onError);
      hls?.destroy();
      el.removeAttribute("src");
      el.load();
    };
  }, [slide.stream, slide.src]);

  // Pause and resume: the button, and a hidden tab.
  useEffect(() => {
    pausedRef.current = paused;
    const el = video.current;
    if (paused) el?.pause();
    else if (el?.getAttribute("src") || el?.currentSrc) el.play().catch(() => {});
  }, [paused]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) video.current?.pause();
      else if (!paused) video.current?.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [paused]);

  // ← and → move through the reel while it holds the screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !trigger.current?.isActive) return;
      if (e.key === "ArrowRight") goTo(indexRef.current + 1);
      if (e.key === "ArrowLeft") goTo(indexRef.current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo]);

  // A new film: the picture fades up and the name rises out of its line.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(".reel-media", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power2.out" });
      gsap.fromTo(".reel-side", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, delay: 0.1, ease: "power3.out" });
      SplitText.create(".reel-label", {
        type: "chars",
        mask: "chars",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.chars, { yPercent: 105, duration: 0.7, ease: "power4.out", stagger: 0.03 }),
      });
    },
    { scope, dependencies: [index], revertOnUpdate: true }
  );

  return (
    <section ref={scope} className="reel" aria-roledescription="carousel" aria-label="Selected work">
      <div className="reel-media" key={slide.project}>
        <video
          ref={video}
          poster={slide.poster}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          style={{ aspectRatio: aspect(slide.ratio) }}
        />
      </div>

      <div className="reel-scrim" aria-hidden="true" />

      <div className="reel-copy" aria-live="polite">
        <p key={`c-${slide.project}`} className="reel-side reel-context">{slide.context}</p>
        {/* Keyed per slide: the letter split rewrites this element's text, so
            React is never asked to update a node GSAP has replaced. */}
        <Link
          key={slide.project}
          href={`/work/${slide.project}`}
          className="reel-label-link"
          aria-label={`${slide.label}, ${slide.context}`}
        >
          <span className="reel-label display">{slide.label}</span>
        </Link>
        <p key={`y-${slide.project}`} className="reel-side reel-year">{slide.year}</p>
      </div>

      <div className="reel-foot">
        <span className="reel-count meta" aria-hidden="true">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
        <div className="reel-bars">
          {slides.map((s, i) => (
            <button
              key={s.project}
              type="button"
              className="reel-bar"
              aria-label={`${s.label}${i === index ? " (showing)" : ""}`}
              aria-current={i === index}
              onClick={() => goTo(i)}
            >
              <span className="reel-bar-fill" ref={(el) => void (fill.current[i] = el)} />
            </button>
          ))}
        </div>
        <span className="reel-hint meta" aria-hidden="true">
          Scroll
        </span>
        <button type="button" className="reel-pause" onClick={() => setUserPaused(!paused)}>
          {paused ? "Play" : "Pause"}
        </button>
      </div>
    </section>
  );
}
