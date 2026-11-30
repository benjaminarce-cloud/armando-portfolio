import Image from "next/image";
import { article, climb, quotes } from "@/lib/press";
import { photoSources } from "@/lib/projects";
import { aspect, ratioOf } from "@/lib/ratio";

export const metadata = { title: "About — Mando" };

/** Him at work: four frames from the BTS set, side by side at their own shapes. */
const FRAMES = [
  { slug: "bts-about-1", alt: "Crouched with a camera on the NBA logo at center court" },
  { slug: "bts-img-5011", alt: "Walking across the empty San Diego State practice gym" },
  { slug: "bts-img-9690-3", alt: "Directing a player on a black backdrop" },
  { slug: "bts-000000010011-2", alt: "At a laptop in a red-lit room, shot on film" },
];

/**
 * About: who he is in one line, a strip of him at work, and what The Daily
 * Aztec printed — the article, his words from it, and the path it reports.
 * Small type, one narrow column, nothing more.
 */
export default function AboutPage() {
  return (
    <div className="frame">
      <h1 className="page-label">about</h1>

      <div className="about-strip">
        {FRAMES.map((f) => {
          const { src, ratio } = photoSources(f.slug, 900);
          return (
            <figure key={f.slug} style={{ aspectRatio: aspect(ratio), "--r": ratioOf(ratio) } as React.CSSProperties}>
              <Image src={src} alt={f.alt} fill sizes="25vw" />
            </figure>
          );
        })}
      </div>

      <div className="about-body">
        <p>
          Armando Aguilar. Videographer, editor, photographer.
          <br />
          Mexicali — San Diego.
        </p>

        <section aria-labelledby="about-press">
          <h2 id="about-press" className="meta about-head">
            {article.outlet.toLowerCase()}, {article.dateLabel.toLowerCase()}
          </h2>
          <p>
            <a href={article.href} target="_blank" rel="noreferrer" className="text-link">
              {article.headline}
            </a>
          </p>
          <p className="meta">by {article.byline}</p>
        </section>

        <section aria-labelledby="about-words">
          <h2 id="about-words" className="meta about-head">
            in his words
          </h2>
          <ul className="about-quotes">
            {quotes.map((q) => (
              <li key={q.text}>
                <figure>
                  <blockquote>“{q.text}”</blockquote>
                  <figcaption>{q.about.toLowerCase()}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="about-climb">
          <h2 id="about-climb" className="meta about-head">
            the climb
          </h2>
          <ol className="about-climb">
            {climb.map((step, i) => (
              <li key={step.when}>
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <span className="when">{step.when.toLowerCase()}</span>
                <span className="what">{step.what}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
