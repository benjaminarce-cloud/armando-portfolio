"use client";

import Link from "next/link";
import { useTransitionRouter } from "@/components/shell/Transition";
import { wipeTarget } from "@/lib/wipe";

type Props = React.ComponentProps<typeof Link>;

/**
 * A Link that leaves with the dune wipe.
 *
 * Anything a person means as "open this somewhere else" — a modifier key, a
 * middle click — and anything that isn't a move to another page of this site
 * (an anchor here, another site, this same page) is left to the browser.
 */
export default function TransitionLink({ href, onClick, ...rest }: Props) {
  const { go } = useTransitionRouter();

  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (rest.target && rest.target !== "_self") return;
        const raw = typeof href === "string" ? href : (href.pathname ?? "") + (href.hash ?? "");
        const to = wipeTarget(raw, window.location.href);
        if (!to) return;
        e.preventDefault();
        go(to);
      }}
    />
  );
}
