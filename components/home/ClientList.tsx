"use client";

import { useRef, useState } from "react";
import Link from "@/components/shell/TransitionLink";
import { gsap, useGSAP } from "@/lib/gsap";
import { aspect } from "@/lib/ratio";
import { POINTER_DESKTOP, useMedia } from "@/lib/useMedia";

export type ClientListItem = {
  id: string;
  label: string;
  count: number;
  preview?: string;
  poster?: string;
  ratio?: string;
};

/**
 * Who he has made work with: one row per client, the name in the display face
 * and how many projects there are, each opening Work filtered to that client.
 *
 * On a desktop, pointing at a name brings up that client's work beside the
 * cursor — one small video, at the clip's own shape so a vertical spot is not
 * cut down to a landscape box — and it follows the pointer down the list.
 * Touch screens and reduced motion get the list alone.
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
      const x = gsap.quickTo(el, "x", { duration: 0.55, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.55, ease: "power3.out" });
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
  const showing = enabled && current?.preview;

  return (
    <div ref={scope} className="clients" onPointerLeave={() => setActive(null)}>
      <ul className="clients-list">
        {items.map((item, i) => (
          <li key={item.id}>
            <Link
              href={`/work?client=${item.id}`}
              className="client-row"
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <span className="client-name display">{item.label}</span>
              <span className="client-count meta">{String(item.count).padStart(2, "0")}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div
        ref={float}
        className={`client-float ${showing ? "is-on" : ""}`}
        style={{ aspectRatio: aspect(current?.ratio ?? "4:3") }}
        aria-hidden="true"
      >
        {showing ? (
          <video key={current.preview} src={current.preview} poster={current.poster} autoPlay muted loop playsInline />
        ) : null}
      </div>
    </div>
  );
}
