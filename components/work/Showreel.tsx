"use client";

import { useEffect, useRef, useState } from "react";
import { aspect } from "@/lib/ratio";
import { streamMode } from "@/lib/reel";
import { useMedia } from "@/lib/useMedia";

/**
 * The showreel at the top of Work — the film the site first opened on — full
 * width, at its own shape, looping. It starts muted (a page can't play sound
 * unasked); the switch under it turns the sound on and off, and starts it if
 * reduced motion had it holding on its poster. It streams adaptively (HLS)
 * through hls.js wherever the browser has Media Source, natively where it has
 * none, and falls back to the plain mp4.
 */
export default function Showreel({
  poster,
  stream,
  src,
  ratio,
}: {
  poster: string;
  stream: string;
  src: string;
  ratio: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const [sound, setSound] = useState(false);
  const soundRef = useRef(false);
  // With reduced motion the film waits on its poster until asked for.
  const [asked, setAsked] = useState(false);
  const active = !reduced || asked;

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

    el.muted = !soundRef.current;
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

  // Flips the sound without touching the source, so the film never restarts;
  // the first press under reduced motion is also what starts it.
  const toggleSound = () => {
    const el = video.current;
    if (!el) return;
    const next = !sound;
    soundRef.current = next;
    el.muted = !next;
    if (!active) setAsked(true);
    else if (next && el.paused) el.play().catch(() => {});
    setSound(next);
  };

  return (
    <>
    <div className="showreel">
      <video
        ref={video}
        poster={poster}
        muted
        loop
        playsInline
        preload="auto"
        aria-label="Showreel"
        style={{ aspectRatio: aspect(ratio) }}
      />
    </div>
    <div className="frame showreel-foot meta">
      <span>reel</span>
      <button type="button" className="showreel-sound" onClick={toggleSound} aria-pressed={sound}>
        {sound ? "sound off" : "sound on"}
      </button>
    </div>
    </>
  );
}
