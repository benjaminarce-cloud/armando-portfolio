"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import Lightbox, { type LightboxItem } from "@/components/Lightbox";
import TilePreview from "@/components/TilePreview";
import SplitLabel from "@/components/work/SplitLabel";
import type { JournalChapter } from "@/lib/bts";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { journalPlacements } from "@/lib/layout";
import { POINTER_DESKTOP, useMedia } from "@/lib/useMedia";

/** A journal frame with its sources resolved on the server. */
export type JournalFrame = JournalChapter["items"][number] & {
  poster: string;
  /** Still at a size worth opening, or the film. */
  full: string;
  preview?: string;
  ratio: string;
};

export type JournalSection = { id: string; title: string; frames: JournalFrame[] };

// How far each depth drifts against the scroll, as a share of its own height.
const DRIFT = [-6, -14, -24];

const aspect = (ratio: string) => ratio.replace(":", " / ");

/**
 * The BTS journal: four rooms of prints, scattered and drifting.
 *
 * Each frame sits at one of three depths and moves against the scroll at its
 * own speed, so the page reads as layers of prints on a table rather than a
 * grid. That drift is the page's only motion besides the chapter names; there
 * is no fade-in on each image. Phones and reduced motion get the same frames
 * in two still columns.
 *
 * Any frame opens in the lightbox, which walks the whole journal in order.
 */
export default function Journal({ sections }: { sections: JournalSection[] }) {
  const scope = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  // The print that opened the lightbox, so focus can go back to it on close.
  const opener = useRef<HTMLButtonElement | null>(null);
  const drift = useMedia(POINTER_DESKTOP);

  const flat = useMemo(() => sections.flatMap((s) => s.frames), [sections]);
  const items: LightboxItem[] = useMemo(
    () =>
      flat.map((f) => ({
        key: f.slug,
        title: f.caption ?? f.alt,
        subject: f.caption ? f.alt : undefined,
        project: undefined,
        poster: f.poster,
        full: { kind: f.kind, src: f.full, poster: f.poster },
      })),
    [flat]
  );

  useGSAP(
    () => {
      if (!drift) return;
      gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((el) => {
        gsap.to(el, {
          yPercent: DRIFT[Number(el.dataset.depth)] ?? 0,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [drift] }
  );

  // Where each chapter's frames start in the lightbox's single list.
  const starts = sections.map((_, s) =>
    sections.slice(0, s).reduce((n, x) => n + x.frames.length, 0)
  );

  return (
    <div ref={scope} className="journal">
      {sections.map((section, s) => {
        const spots = journalPlacements(
          section.frames.map((f) => f.size),
          s * 3 + 1
        );
        return (
          <section key={section.id} id={section.id} className="journal-chapter frame">
            <SplitLabel text={section.title} outline={s % 2 === 1} className="journal-title" />
            <div className="journal-grid">
              {section.frames.map((f, i) => {
                const index = starts[s] + i;
                const spot = spots[i];
                const style = {
                  "--col": spot.col,
                  "--offset": `${spot.offset}px`,
                  "--tilt": `${spot.rotate}deg`,
                } as React.CSSProperties;
                return (
                  <figure key={f.slug} className="journal-frame" style={style} data-size={f.size}>
                    <div data-depth={f.depth} className="journal-drift">
                      <button
                        type="button"
                        className="journal-print"
                        style={{ aspectRatio: aspect(f.ratio) }}
                        onClick={(e) => {
                          opener.current = e.currentTarget;
                          setOpen(index);
                        }}
                        aria-label={`Open: ${f.alt}`}
                      >
                        {i % 4 === 1 ? <span className="journal-tape" aria-hidden="true" /> : null}
                        {f.kind === "video" ? (
                          <TilePreview
                            poster={f.poster}
                            preview={f.preview}
                            alt={f.alt}
                            sizes="(min-width: 900px) 40vw, 50vw"
                            mode="auto"
                          />
                        ) : (
                          <Image
                            src={f.poster}
                            alt={f.alt}
                            fill
                            sizes={f.size === "l" ? "(min-width: 900px) 55vw, 100vw" : "(min-width: 900px) 30vw, 50vw"}
                          />
                        )}
                      </button>
                      {f.caption ? <figcaption className="journal-caption serif">{f.caption}</figcaption> : null}
                    </div>
                  </figure>
                );
              })}
            </div>
          </section>
        );
      })}

      {open !== null ? (
        <Lightbox
          items={items}
          index={open}
          onClose={() => {
            setOpen(null);
            requestAnimationFrame(() => opener.current?.focus());
          }}
          onMove={setOpen}
        />
      ) : null}
    </div>
  );
}
