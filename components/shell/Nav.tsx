"use client";

import Link from "@/components/shell/TransitionLink";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/work", label: "Work" },
  { href: "/bts", label: "BTS" },
  { href: "/press", label: "Press" },
  { href: "#contact", label: "Contact" },
] as const;

/**
 * The bar across the top of every page: the wordmark home, and four places.
 *
 * Contact is not a page. The footer on every page is the contact, so the link
 * scrolls to it wherever you are.
 */
export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="nav frame">
      <Link href="/" className="nav-mark" aria-label="Mando, home">
        MANDO
      </Link>

      <nav aria-label="Main">
        <ul className="nav-links">
          {LINKS.map((link) => {
            const active = link.href.startsWith("/") && pathname.startsWith(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className="nav-link"
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
