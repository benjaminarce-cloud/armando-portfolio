import Link from "@/components/shell/TransitionLink";
import Clipping from "@/components/press/Clipping";
import DuneLines from "@/components/shell/DuneLines";
import SplitLabel from "@/components/work/SplitLabel";
import { article, climb, quotes } from "@/lib/press";

export const metadata = { title: "Press — Mando" };

// How far in each quote starts, so the column steps rather than stacks.
const QUOTE_INDENT = ["0", "8vw", "2vw", "11vw"];

/**
 * The Daily Aztec's feature, Nov. 24, 2026: the clipping, his words from it,
 * and the path it reports, in order.
 */
export default function PressPage() {
  return (
    <>
      <section className="frame press-intro">
        <SplitLabel as="h1" text="Press" outline className="press-title" />
        <p className="serif press-lede">
          In {article.outlet}, before graduation.
        </p>
      </section>

      <section className="frame press-body">
        <Clipping />
        <div className="press-quotes">
          {quotes.map((q, i) => (
            <figure
              key={q.text}
              className="press-quote"
              style={{ "--indent": QUOTE_INDENT[i % QUOTE_INDENT.length] } as React.CSSProperties}
            >
              <blockquote className="serif">“{q.text}”</blockquote>
              <figcaption className="meta">{q.about}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="press-climb">
        <DuneLines />
        <div className="frame press-climb-inner">
          <SplitLabel text="The climb" className="press-climb-title" />
          <p className="meta press-climb-note">As {article.outlet} reported it.</p>
          <ol className="climb">
            {climb.map((step) => (
              <li key={step.when} className="climb-step">
                <span className="climb-when">{step.when}</span>
                <span className="climb-what">{step.what}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Link href="/work" className="frame press-next">
        <span className="meta">Next</span>
        <span className="label hollow press-next-label">Work</span>
      </Link>
    </>
  );
}
