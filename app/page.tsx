import Clock from "@/components/home/Clock";
import Link from "@/components/shell/TransitionLink";
import { PAGES } from "@/lib/minimal";

/**
 * Home, the way supreme.com's is: one column in the middle of the page —
 * the name, who he is, San Diego's date and time — and under it the four
 * places, as a plain list. Nothing behind it but the grain.
 */
export default function Page() {
  return (
    <section className="home" aria-label="Mando">
      <div className="home-stack">
        <h1 className="home-mark display">Mando</h1>
        <p className="home-name">Armando Aguilar</p>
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
