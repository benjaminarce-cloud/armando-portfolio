"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import Lightbox, { type LightboxItem } from "@/components/Lightbox";
import TilePreview from "@/components/TilePreview";
import type { JournalChapter } from "@/lib/bts";
import { aspect } from "@/lib/ratio";

/** A journal frame with its sources resolved on the server. */
export type JournalFrame = JournalChapter["items"][number] & {
  poster: string;
  /** Still at a size worth opening, or the film. */
  full: string;
  preview?: string;
  ratio: string;
};

export type JournalSection = { id: string; title: string; frames: JournalFrame[] };

/**
 * The BTS journal: four rooms, each a plain head and its frames.
 *
 * The frames sit in columns — three on a desktop, two on a phone — each at the
 * exact shape it was shot, with equal gutters, so a vertical and a landscape
 * stand side by side as they are rather than cut down to one box. Nothing
 * drifts, tilts or fades in: the photographs are the whole page.
 *
 * Any frame opens in the lightbox, which walks the whole journal in order.
 */
export default function Journal({ sections }: { sections: JournalSection[] }) {
  const [open, setOpen] = useState<number | null>(null);
  // The frame that opened the lightbox, so focus can go back to it on close.
  const opener = useRef<HTMLButtonElement | null>(null);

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

  // Where each room's frames start in the lightbox's single list.
  const starts = sections.map((_, s) =>
    sections.slice(0, s).reduce((n, x) => n + x.frames.length, 0)
  );

  return (
    <div className="journal">
      {sections.map((section, s) => (
        <section key={section.id} id={section.id} className="frame journal-room" aria-labelledby={`${section.id}-title`}>
          <header className="journal-head">
            <span className="meta">{String(s + 1).padStart(2, "0")}</span>
            <h2 id={`${section.id}-title`} className="journal-title display">
              {section.title}
            </h2>
            <span className="meta journal-count">[{section.frames.length}]</span>
          </header>

          <div className="journal-grid">
            {section.frames.map((f, i) => {
              const index = starts[s] + i;
              return (
                <figure key={f.slug} className="journal-frame">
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
                    {f.kind === "video" ? (
                      <TilePreview
                        poster={f.poster}
                        preview={f.preview}
                        alt={f.alt}
                        sizes="(min-width: 900px) 31vw, 48vw"
                        mode="auto"
                      />
                    ) : (
                      <Image src={f.poster} alt={f.alt} fill sizes="(min-width: 900px) 31vw, 48vw" />
                    )}
                  </button>
                  {f.caption ? <figcaption className="journal-caption">{f.caption}</figcaption> : null}
                </figure>
              );
            })}
          </div>
        </section>
      ))}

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
