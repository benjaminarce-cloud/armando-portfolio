"use client";

import { useEffect, useRef } from "react";
import { streamMode } from "@/lib/reel";
import { useMedia } from "@/lib/useMedia";

/**
 * The showreel behind the home page: the film the first site opened on, full
 * screen, muted and looping, shown as it is in both themes (only the letters
 * over it follow the theme). It's a background, so it fills the screen; the
 * film's own shape is kept wherever it is the work itself. It streams
 * adaptively (HLS) through hls.js wherever the browser has Media Source,
 * natively where it has none, and falls back to the plain mp4. With reduced
 * motion it holds on its poster.
 */
export default function Reel({ poster, stream, src }: { poster: string; stream: string; src: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const active = !reduced;

  useEffect(() => {
    const el = video.current;
    if (!el || !active) return;
    let hls: { destroy: () => void } | null = null;
    let cancelled = false;
    const play = () => {
      if (!cancelled) el.play().catch(() => {});
    };
    const fallback = () => {
      if (cancelled) return;
      el.src = src;
      play();
    };
    const native = () => {
      el.src = stream;
      play();
    };

    el.muted = true;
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
          h.loadSource(stream);
          h.attachMedia(el);
          play();
        })
        .catch(fallback);
    }
    const onError = () => {
      if (el.getAttribute("src") === stream) fallback();
    };
    el.addEventListener("error", onError);

    return () => {
      cancelled = true;
      el.removeEventListener("error", onError);
      hls?.destroy();
      el.removeAttribute("src");
      el.load();
    };
  }, [stream, src, active]);

  return (
    <div className="home-reel" aria-hidden="true">
      <video ref={video} poster={poster} muted loop playsInline preload="auto" />
    </div>
  );
}
