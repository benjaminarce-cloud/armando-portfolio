import Link from "@/components/shell/TransitionLink";
import ClientChapter from "@/components/work/ClientChapter";
import SplitLabel from "@/components/work/SplitLabel";
import { chapters } from "@/lib/work";

export const metadata = { title: "Work — Mando" };

/**
 * Work, by who it was made with.
 *
 * The page opens on its own name and an index of clients with how much there
 * is under each; every chapter after that is one client. Everything on it —
 * the order, the counts, the "New" marks — comes from lib/projects.ts.
 */
export default function WorkPage() {
  const list = chapters();

  return (
    <>
      <section className="frame work-intro">
        <SplitLabel as="h1" text="Work" className="work-title" />
        <nav aria-label="Clients" className="work-index">
          <ul>
            {list.map(({ client, tiles }) => (
              <li key={client.id}>
                <Link href={`#${client.id}`} className="work-index-link">
                  <span>{client.label}</span>
                  <span className="meta">{tiles.length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {list.map((chapter, i) => (
        <ClientChapter key={chapter.client.id} chapter={chapter} index={i} />
      ))}
    </>
  );
}
