"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

/**
 * An oversized label that arrives letter by letter, and can lock in place.
 *
 * The letters rise out of their own masks as the label comes on screen — once,
 * not every time it passes. With `pin`, the label then holds near the top of
 * the screen while the rest of its section scrolls under it, and lets go as the
 * section ends: Armando's "oversized labels" that stay with the work they name.
 *
 * Pinning is desktop-and-pointer only. On a phone the label is wider than half
 * the screen's height is tall, and a pinned one would cover the work.
 *
 * `autoSplit` re-splits when the display face finishes loading, so a label
 * split against the fallback font never ends up with the wrong letter widths;
 * the entrance lives in `onSplit` so it survives that re-split.
 */
export default function SplitLabel({
  text,
  as = "h2",
  outline = false,
  pin = false,
  className = "",
}: {
  text: string;
  as?: "h1" | "h2" | "p";
  outline?: boolean;
  pin?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const Tag = as as "h2";

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;

      SplitText.create(el, {
        // Words as well as characters: a line may only break between words.
        // Split to bare characters, every letter is its own inline box and a
        // label wraps mid-word.
        type: "words, chars",
        mask: "chars",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.chars, {
            yPercent: 110,
            duration: 0.9,
            ease: "power4.out",
            stagger: 0.025,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          }),
      });

      if (pin) {
        const section = el.closest("section");
        gsap.matchMedia().add("(min-width: 900px) and (hover: hover)", () => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 11%",
            endTrigger: section ?? el,
            end: "bottom 55%",
            pin: true,
            pinSpacing: false,
          });
        });
      }
    },
    { scope: ref }
  );

  return (
    <Tag ref={ref} className={`display ${outline ? "display-quiet" : ""} ${className}`}>
      {text}
    </Tag>
  );
}
