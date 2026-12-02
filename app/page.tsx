import Clock from "@/components/home/Clock";
import Reel from "@/components/home/Reel";
import Link from "@/components/shell/TransitionLink";
import { clipBySlug, clipSources } from "@/lib/clips";
import { PAGES } from "@/lib/minimal";

/**
 * Home, the way supreme.com's is: one column in the middle of the page —
 * "mando" in the small type (he goes by Mando, not his full name; no big
 * wordmark), the visitor's own date and time — and under it the four places,
 * centred.
 * Behind it, the showreel the first site opened on.
 */
export default function Page() {
  const reel = clipSources(clipBySlug("intro-hero"));
  return (
    <section className="home" aria-label="Mando">
      <Reel poster={reel.poster} stream={reel.stream} src={reel.src} />
      <div className="home-stack">
        <h1 className="home-name">mando</h1>
        <p className="home-time">
          <Clock />
        </p>
        <ul className="home-list">
          {PAGES.map((p) => (
            <li key={p.href}>
              <Link href={p.href}>{p.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
