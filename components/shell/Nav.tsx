"use client";

import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/shell/ThemeToggle";
import Link from "@/components/shell/TransitionLink";
import { PAGES } from "@/lib/minimal";

/**
 * The header. Home has none — the home page is itself the menu — only the
 * theme switch in the corner. Every other page gets one thin line: MANDO back
 * home on the left, the four places and the switch on the right.
 */
export default function Nav() {
  const pathname = usePathname();
  if (pathname === "/") return <ThemeToggle className="home-toggle" />;
  const on = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="frame site-head">
      <Link href="/" className="site-mark display" aria-label="Mando, home">
        Mando
      </Link>
      <nav className="site-nav" aria-label="Main">
        {PAGES.map((p) => (
          <Link key={p.href} href={p.href} aria-current={on(p.href) ? "page" : undefined}>
            {p.label}
          </Link>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
