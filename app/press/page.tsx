import Link from "@/components/shell/TransitionLink";
import Clipping from "@/components/press/Clipping";
import { article, climb, quotes } from "@/lib/press";

export const metadata = { title: "Press — Mando" };

/**
 * The Daily Aztec's feature, Nov. 24, 2026: the article, his words from it,
 * and the path it reports, numbered because it is the one real sequence here.
 */
export default function PressPage() {
  return (
    <>
      <header className="frame page-pad page-head">
        <h1 className="page-title display">Press</h1>
      </header>

      <section className="frame press-body" aria-label={`In ${article.outlet}`}>
        <Clipping />
        <div className="press-quotes">
          <p className="meta press-quotes-head">In his words</p>
          {quotes.map((q) => (
            <figure key={q.text} className="press-quote">
              <blockquote>“{q.text}”</blockquote>
              <figcaption className="meta">{q.about}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="frame press-climb" aria-labelledby="climb-title">
        <div className="section-head">
          <h2 id="climb-title" className="section-title">
            The climb
          </h2>
          <span className="meta">As {article.outlet} reported it</span>
        </div>
        <ol className="climb">
          {climb.map((step, i) => (
            <li key={step.when} className="climb-step">
              <span className="climb-index meta">{String(i + 1).padStart(2, "0")}</span>
              <span className="climb-when display">{step.when}</span>
              <span className="climb-what">{step.what}</span>
            </li>
          ))}
        </ol>
      </section>

      <Link href="/work" className="frame press-next">
        <span className="meta">Next</span>
        <span className="press-next-label display">Work</span>
      </Link>
    </>
  );
}
