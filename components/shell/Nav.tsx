"use client";

import { usePathname } from "next/navigation";
import Link from "@/components/shell/TransitionLink";

/**
 * One quiet row across the top, the way This Was Major sets it: two places on
 * the left with how much is in each, the name in the middle, two on the right.
 * The page you are on is in full white, the rest are dimmed.
 *
 * Counts come in from the layout's data so they never go stale.
 */
export default function Nav({ counts }: { counts: { work: number; bts: number } }) {
  const pathname = usePathname();
  const on = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="nav">
      <nav aria-label="Main" className="nav-row">
        <Link href="/work" className="nav-link" aria-current={on("/work") ? "page" : undefined}>
          Work <span className="nav-count">[{counts.work}]</span>
        </Link>
        <Link href="/bts" className="nav-link" aria-current={on("/bts") ? "page" : undefined}>
          BTS <span className="nav-count">[{counts.bts}]</span>
        </Link>
        <Link href="/" className="nav-mark" aria-label="Mando, home">
          Mando
        </Link>
        <Link href="/press" className="nav-link" aria-current={on("/press") ? "page" : undefined}>
          Press
        </Link>
        <Link href="#contact" className="nav-link">
          Contact
        </Link>
      </nav>
    </header>
  );
}
