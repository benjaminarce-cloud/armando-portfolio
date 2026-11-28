"use client";

import { useEffect, useRef } from "react";

/**
 * The opener: the reel, and the name across the foot of it.
 *
 * The reel is shown at its own shape, never cropped to fill — he asked for
 * that on the last build ("leave the format alone, even if that means bars"),
 * and on the desert ground the bars are just the page: dark brown either side
 * of a 4:3 frame. It is graded down a little and fades into the ground at the
 * bottom so MANDO, set wider than the screen, can sit over it.
 *
 * The section stops short of the full screen on purpose, so there is visibly
 * something under it. `svh`, not `vh`, because on iOS `vh` measures the screen
 * with the browser chrome hidden and the hero would arrive taller than it.
 *
 * Muted is set on the element before play(): React sets `muted` as a property
 * and never reflects it to the attribute, and the autoplay check reads the
 * element's state — without this the reel can sit on its poster. The reel's
 * audio track is digital silence, so there is no sound control to offer.
 */
export default function Hero({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => {});
  }, []);

  return (
    <section className="hero">
      <div className="hero-reel">
        <video
          ref={ref}
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="Showreel"
        />
      </div>

      <div className="frame hero-copy">
        <p className="hero-name">
          <span className="hero-name-full">Armando Aguilar</span>
          <span className="meta">Videographer, editor, photographer</span>
        </p>
        <p className="meta hero-place">Mexicali — San Diego</p>
      </div>

      <h1 className="label hero-mark" aria-label="Mando">
        Mando
      </h1>
    </section>
  );
}
