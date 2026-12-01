"use client";

import { useSyncExternalStore } from "react";
import { formatClock } from "@/lib/minimal";

const subscribe = (notify: () => void) => {
  const tick = setInterval(notify, 1000);
  return () => clearInterval(tick);
};

/**
 * The visitor's own date, time and zone, live. Empty in the server HTML (the
 * server's clock and zone are not the visitor's), filled the instant the page
 * hydrates.
 */
export default function Clock() {
  const now = useSyncExternalStore(subscribe, () => formatClock(new Date()), () => "");
  return <time suppressHydrationWarning>{now}</time>;
}
