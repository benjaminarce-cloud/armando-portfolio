"use client";

import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/shell/ThemeToggle";
import Link from "@/components/shell/TransitionLink";
import { PAGES } from "@/lib/minimal";

/**
 * The header. Home has none: the home page is itself the menu, and it looks
 * the same in both themes, so the theme switch lives in this header only.
 * Every other page gets one thin line: "mando", small like the rest, back
 * home on the left, the four places and the switch on the right.
 */
export default function Nav() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  const on = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="frame site-head">
      <Link href="/" className="site-mark" aria-label="Mando, home">
        mando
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
