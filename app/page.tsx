import ClientList, { type ClientListItem } from "@/components/home/ClientList";
import FeaturedReel, { type ReelSlide } from "@/components/home/FeaturedReel";
import { clipBySlug, clipSources } from "@/lib/clips";
import { featured } from "@/lib/featured";
import { chapters } from "@/lib/work";

/**
 * Home: the Top 5, full screen, then who he has made work with.
 *
 * Nothing else. This Was Major opens on its featured reel and lets the work be
 * the whole first impression; a list of clients under it says the rest.
 */
export default function Page() {
  const slides: ReelSlide[] = featured.map((f) => {
    const clip = clipBySlug(f.clip);
    const { poster, stream, src } = clipSources(clip);
    return { project: f.project, label: f.label, context: f.context, year: f.year, ratio: clip.ratio, poster, stream, src };
  });

  const clients: ClientListItem[] = chapters().map(({ client, tiles }) => {
    const moving = tiles.find((t) => t.preview);
    return {
      id: client.id,
      label: client.label,
      count: tiles.length,
      preview: moving?.preview,
      poster: moving?.poster,
      ratio: moving?.ratio,
    };
  });

  return (
    <>
      <FeaturedReel slides={slides} />

      <section className="frame home-clients" aria-labelledby="clients-title">
        <div className="section-head">
          <h2 id="clients-title" className="section-title">
            Clients
          </h2>
          <span className="meta">{clients.length}</span>
        </div>
        <ClientList items={clients} />
      </section>
    </>
  );
}
