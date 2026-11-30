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
 * BTS: one wall of every frame, the way his own site lays its work out — in
 * columns, each frame at the exact shape it was shot, touching its
 * neighbours with no gap, and some room at the sides. No headings, no
 * captions. Any frame opens in the lightbox, which walks the whole wall.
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

  return (
    <>
      <div className="bts-wall">
        {flat.map((f, index) => (
          <button
            key={f.slug}
            type="button"
            className="bts-print"
            style={{ aspectRatio: aspect(f.ratio) }}
            onClick={(e) => {
              opener.current = e.currentTarget;
              setOpen(index);
            }}
            aria-label={`Open: ${f.alt}`}
          >
            {f.kind === "video" ? (
              <TilePreview poster={f.poster} preview={f.preview} alt={f.alt} sizes="(min-width: 900px) 16vw, 50vw" mode="auto" />
            ) : (
              <Image src={f.poster} alt={f.alt} fill sizes="(min-width: 900px) 16vw, 50vw" />
            )}
          </button>
        ))}
      </div>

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
    </>
  );
}
