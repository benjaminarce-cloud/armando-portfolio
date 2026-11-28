import Image from "next/image";
import Link from "@/components/shell/TransitionLink";
import ClientList, { type ClientListItem } from "@/components/home/ClientList";
import Hero from "@/components/home/Hero";
import Ticker from "@/components/home/Ticker";
import DuneLines from "@/components/shell/DuneLines";
import SplitLabel from "@/components/work/SplitLabel";
import WorkTile from "@/components/work/WorkTile";
import { journal } from "@/lib/bts";
import { isNew, NEWEST_DROP } from "@/lib/clients";
import { clipBySlug, clipSources } from "@/lib/clips";
import { placements, shapeOf } from "@/lib/layout";
import { heroUrl } from "@/lib/media";
import { quotes, article } from "@/lib/press";
import { photoSources, projects } from "@/lib/projects";
import { chapters, workTile } from "@/lib/work";

/** Five frames from the journal, scattered as a way in to it. */
const TEASER = [
  "bts-000000010011-2",
  "bts-img-8812",
  "bts-000000010022-3",
  "bts-img-6489-2",
  "bts-img-7120-5",
];

/**
 * Home: the reel, what's new, who he works with, what the paper said, and a
 * way into the journal. Everything here is read off lib/ — the new work and
 * the ticker change themselves when a drop lands.
 */
export default function Page() {
  const intro = clipBySlug("intro-hero");
  const newest = projects.filter(isNew).map(workTile);
  const lead = newest.slice(0, 4);
  const spots = placements(lead.map((t) => shapeOf(t.ratio)), 2);
  const month = new Date(`${NEWEST_DROP}-01T12:00:00Z`).toLocaleString("en-US", {
    month: "long",
    timeZone: "UTC",
  });

  const clientItems: ClientListItem[] = chapters().map(({ client, tiles }) => {
    const moving = tiles.find((t) => t.preview);
    return {
      id: client.id,
      label: client.label,
      count: tiles.length,
      preview: moving?.preview,
      poster: moving?.poster,
    };
  });

  const quote = quotes.find((q) => q.text.startsWith("It’s always a climb")) ?? quotes[0];
  const items = journal.flatMap((c) => c.items);
  const teaser = TEASER.map((slug) => {
    const item = items.find((i) => i.slug === slug)!;
    const { src, ratio } = photoSources(slug, 900);
    const [w, h] = ratio.split(":").map(Number);
    return { ...item, src, height: Math.round((900 * h) / w) };
  });

  return (
    <>
      <Hero src={heroUrl(intro.filmId)} poster={clipSources(intro).poster} />

      <Ticker items={newest.map((t) => t.title)} />

      <section className="frame home-new">
        <div className="home-new-head">
          <p className="serif home-kicker">New in {month}</p>
          <Link href="/work" className="text-link">
            All the work
          </Link>
        </div>
        <div className="work-grid">
          {lead.map((t, i) => (
            <WorkTile
              key={t.slug}
              tile={t}
              col={spots[i].col}
              offset={spots[i].offset}
              sizes={shapeOf(t.ratio) === "wide" ? "(min-width: 900px) 55vw, 100vw" : "(min-width: 900px) 28vw, 50vw"}
            />
          ))}
        </div>
      </section>

      <section className="frame home-clients" aria-label="Clients">
        <ClientList items={clientItems} />
      </section>

      <section className="home-quote">
        <DuneLines className="home-quote-dunes" />
        <figure className="frame home-quote-inner">
          <blockquote className="serif home-quote-text">“{quote.text}”</blockquote>
          <figcaption className="home-quote-cap">
            <span className="meta">
              Armando Aguilar, to {article.outlet}, {article.dateLabel}
            </span>
            <Link href="/press" className="text-link">
              Read the feature
            </Link>
          </figcaption>
        </figure>
      </section>

      <section className="frame home-bts">
        <div className="home-bts-head">
          <SplitLabel text="BTS" outline className="home-bts-label" />
          <Link href="/bts" className="text-link">
            Open the journal
          </Link>
        </div>
        <Link href="/bts" className="home-bts-frames" aria-label="Open the BTS journal">
          {teaser.map((f, i) => (
            <span key={f.slug} className={`home-bts-frame home-bts-frame-${i}`}>
              <Image src={f.src} alt={f.alt} width={900} height={f.height} sizes="(min-width: 900px) 24vw, 46vw" />
            </span>
          ))}
        </Link>
      </section>
    </>
  );
}
