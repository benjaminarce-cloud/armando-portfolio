"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "@/components/shell/TransitionLink";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";
import { aspect } from "@/lib/ratio";
import { useMedia } from "@/lib/useMedia";
import { slideLength, step } from "@/lib/reel";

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

/**
 * The Top 5, full screen, one at a time — the way This Was Major opens.
 *
 * Each film plays at its own shape, fitted to the screen on black, so a 4:3
 * piece is never cut down to fill a widescreen. The name of the piece sits
 * over it in the display face, what it is on the left, the year on the right,
 * and five bars along the foot mark where the reel is and let you jump.
 *
 * A slide lasts as long as its clip, capped at twelve seconds (lib/reel.ts).
 * Films stream adaptively (HLS): Safari plays the stream itself, other
 * browsers through hls.js, loaded only when needed; anything that fails falls
 * back to the plain mp4. Only the slide on screen has a video element, so the
 * reel never holds more than one stream open.
 *
 * The reel pauses while the tab is hidden and has a pause button, since
 * moving content that changes on its own must be stoppable. With reduced
 * motion it starts paused and slides change without the crossfade.
 */
export default function FeaturedReel({ slides }: { slides: ReelSlide[] }) {
  const scope = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const fill = useRef<(HTMLSpanElement | null)[]>([]);
  const progress = useRef<gsap.core.Tween | null>(null);
  const [index, setIndex] = useState(0);
  // Reduced motion starts paused; a visitor's own choice always wins.
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const paused = userPaused ?? reduced;
  const pausedRef = useRef(paused);

  // The reel waits for the opener to lift, so the first film is not half over
  // before anyone can see it. With no opener this visit it starts at once.
  const [ready, setReady] = useState(false);
  const slide = slides[index];
  const go = useCallback((next: number) => setIndex(next), []);

  useEffect(() => {
    const start = () => setReady(true);
    const seen = document.documentElement.dataset.intro === "seen";
    if (seen || !document.querySelector(".loader")) {
      const id = requestAnimationFrame(start);
      return () => cancelAnimationFrame(id);
    }
    window.addEventListener("mando:intro-done", start, { once: true });
    return () => window.removeEventListener("mando:intro-done", start);
  }, []);

  // Attach the stream to the one video on screen.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let hls: { destroy: () => void } | null = null;
    let cancelled = false;

    const fallback = () => {
      if (cancelled) return;
      el.src = slide.src;
      el.play().catch(() => {});
    };

    el.muted = true;
    if (el.canPlayType("application/vnd.apple.mpegurl")) {
      el.src = slide.stream;
      el.play().catch(() => {});
    } else {
      import("hls.js")
        .then(({ default: Hls }) => {
          if (cancelled) return;
          if (!Hls.isSupported()) return fallback();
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
          el.play().catch(() => {});
        })
        .catch(fallback);
    }
    // Only a source that was set and failed counts: emptying the element (as
    // the cleanup below does) raises an error event of its own.
    const onError = () => {
      if (el.getAttribute("src") || el.currentSrc) fallback();
    };
    el.addEventListener("error", onError);

    return () => {
      cancelled = true;
      el.removeEventListener("error", onError);
      hls?.destroy();
      el.removeAttribute("src");
      el.load();
    };
  }, [slide.stream, slide.src]);

  // The bar for this slide fills over the slide's length, then the reel moves on.
  const startProgress = useCallback(
    (duration: number) => {
      const bar = fill.current[index];
      if (!bar) return;
      progress.current?.kill();
      fill.current.forEach((b, i) => b && gsap.set(b, { scaleX: i < index ? 1 : 0 }));
      progress.current = gsap.to(bar, {
        scaleX: 1,
        duration: slideLength(duration),
        ease: "none",
        paused: pausedRef.current,
        onComplete: () => go(step(index, slides.length, 1)),
      });
    },
    [index, go, slides.length]
  );

  // Until the clip reports its length, time the slide at the cap.
  useEffect(() => {
    if (!ready) return;
    startProgress(NaN);
    const el = video.current;
    if (!el) return;
    const onMeta = () => startProgress(el.duration);
    el.addEventListener("loadedmetadata", onMeta);
    if (el.readyState >= 1) onMeta();
    return () => el.removeEventListener("loadedmetadata", onMeta);
  }, [startProgress, ready]);

  // Pause and resume: the button, and a hidden tab.
  useEffect(() => {
    pausedRef.current = paused;
    const el = video.current;
    if (paused) {
      progress.current?.pause();
      el?.pause();
    } else {
      progress.current?.resume();
      el?.play().catch(() => {});
    }
  }, [paused]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        progress.current?.pause();
        video.current?.pause();
      } else if (!paused) {
        progress.current?.resume();
        video.current?.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [paused]);

  // ← and → move the reel while it is on screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const box = scope.current?.getBoundingClientRect();
      if (!box || box.bottom < 0 || box.top > window.innerHeight) return;
      if (e.key === "ArrowRight") go(step(index, slides.length, 1));
      if (e.key === "ArrowLeft") go(step(index, slides.length, -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go, slides.length]);

  // A new slide: the picture fades up and the name rises out of its line.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(".reel-media", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "power2.out" });
      gsap.fromTo(".reel-side", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.15, ease: "power3.out" });
      SplitText.create(".reel-label", {
        type: "chars",
        mask: "chars",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.chars, { yPercent: 105, duration: 0.8, ease: "power4.out", stagger: 0.03 }),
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
        <div className="reel-bars">
          {slides.map((s, i) => (
            <button
              key={s.project}
              type="button"
              className="reel-bar"
              aria-label={`${s.label}${i === index ? " (playing)" : ""}`}
              aria-current={i === index}
              onClick={() => go(i)}
            >
              <span className="reel-bar-fill" ref={(el) => void (fill.current[i] = el)} />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="reel-pause"
          onClick={() => setUserPaused(!paused)}
        >
          {paused ? "Play" : "Pause"}
        </button>
      </div>
    </section>
  );
}
