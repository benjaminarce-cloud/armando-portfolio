"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/shell/TransitionLink";
import { aspect } from "@/lib/ratio";
import { POINTER_DESKTOP, useMedia } from "@/lib/useMedia";

export type ClientTile = {
  id: string;
  label: string;
  count: number;
  preview?: string;
  poster?: string;
  ratio?: string;
};

/**
 * Who he has made work with, as a wall: one square per client, each holding a
 * piece of that client's work at its own shape in the middle of the square,
 * like a print hung on a black wall, with the name over it.
 *
 * At rest every tile is dark and still. Pointing at one (or tabbing to it)
 * brings it up to full brightness and plays it; on a phone, the tile nearest
 * the middle of the screen plays. Only one ever plays at a time. With reduced
 * motion the tiles brighten but never play. Each opens Work filtered to that
 * client.
 */
export default function ClientWall({ items }: { items: ClientTile[] }) {
  const [active, setActive] = useState<number | null>(null);
  const desktop = useMedia(POINTER_DESKTOP);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const wall = useRef<HTMLUListElement>(null);

  // On touch screens there is no pointing, so the scroll chooses: the tile
  // whose centre is nearest the middle of the screen, while the wall is in view.
  useEffect(() => {
    if (desktop) return;
    const list = wall.current;
    if (!list) return;
    let raf = 0;
    const pick = () => {
      raf = 0;
      const tiles = [...list.querySelectorAll<HTMLElement>("[data-tile]")];
      const middle = window.innerHeight / 2;
      let best: number | null = null;
      let bestDistance = Infinity;
      tiles.forEach((tile, i) => {
        const box = tile.getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) return;
        const distance = Math.abs(box.top + box.height / 2 - middle);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(pick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [desktop]);

  return (
    <ul ref={wall} className="client-wall" onPointerLeave={() => desktop && setActive(null)}>
      {items.map((item, i) => {
        const on = active === i;
        const playing = on && !reduced && item.preview;
        return (
          <li key={item.id} data-tile>
            <Link
              href={`/work?client=${item.id}`}
              className={`client-tile ${on ? "is-on" : ""}`}
              onPointerEnter={() => desktop && setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => desktop && setActive(null)}
              aria-label={`${item.label}, ${item.count} ${item.count === 1 ? "project" : "projects"}`}
            >
              <span className="client-tile-frame" style={{ aspectRatio: aspect(item.ratio ?? "4:3") }} aria-hidden="true">
                {item.poster ? <Image src={item.poster} alt="" fill sizes="(min-width: 900px) 22vw, 46vw" /> : null}
                {playing ? <video key={item.preview} src={item.preview} poster={item.poster} autoPlay muted loop playsInline /> : null}
              </span>
              <span className="client-tile-name display">{item.label}</span>
              <span className="client-tile-index meta">{String(i + 1).padStart(2, "0")}</span>
              <span className="client-tile-count meta">[{String(item.count).padStart(2, "0")}]</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
