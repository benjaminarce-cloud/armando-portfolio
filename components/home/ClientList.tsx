"use client";

import Link from "@/components/shell/TransitionLink";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { POINTER_DESKTOP, useMedia } from "@/lib/useMedia";

export type ClientListItem = {
  id: string;
  label: string;
  count: number;
  preview?: string;
  poster?: string;
};

// How far in each label starts, in vw, so the list steps across the page
// instead of lining up — the Claude Design board's own margins.
const INDENT = [0, 22, 6, 14, 2, 30, 10, 18];

/**
 * Who he has made work with, set as large as the page allows.
 *
 * On a desktop, pointing at a name brings up that client's work under the
 * cursor: one small video that follows the pointer and changes source as you
 * move down the list, so the list reads as a reel. It is one element, not one
 * per name, so hovering down the list never opens more than one stream. Touch
 * screens and reduced motion get the list alone.
 */
export default function ClientList({ items }: { items: ClientListItem[] }) {
  const scope = useRef<HTMLDivElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const enabled = useMedia(POINTER_DESKTOP);

  useGSAP(
    () => {
      const el = float.current;
      if (!el || !enabled) return;

      const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        x(e.clientX);
        y(e.clientY);
      };
      window.addEventListener("pointermove", move);
      return () => window.removeEventListener("pointermove", move);
    },
    { scope, dependencies: [enabled] }
  );

  const current = active === null ? null : items[active];

  return (
    <div ref={scope} className="clients" onPointerLeave={() => setActive(null)}>
      <ul className="clients-list">
        {items.map((item, i) => (
          <li key={item.id} style={{ marginLeft: `${INDENT[i % INDENT.length]}vw` }}>
            <Link
              href={`/work#${item.id}`}
              className={`client-name label ${i % 2 === 1 ? "hollow" : ""}`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              {item.label}
              <sup className="client-count">{item.count}</sup>
            </Link>
          </li>
        ))}
      </ul>

      <div
        ref={float}
        className={`client-float ${enabled && current?.preview ? "is-on" : ""}`}
        aria-hidden="true"
      >
        {enabled && current?.preview ? (
          <video
            key={current.preview}
            src={current.preview}
            poster={current.poster}
            autoPlay
            muted
            loop
            playsInline
          />
        ) : null}
      </div>
    </div>
  );
}
