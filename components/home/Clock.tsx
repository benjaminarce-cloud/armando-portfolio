"use client";

import { useSyncExternalStore } from "react";
import { formatClock } from "@/lib/minimal";

const subscribe = (notify: () => void) => {
  const tick = setInterval(notify, 1000);
  return () => clearInterval(tick);
};

/**
 * San Diego's date and time, live. Empty in the server HTML (the server's
 * clock is not the visitor's moment), filled the instant the page hydrates.
 */
export default function Clock() {
  const now = useSyncExternalStore(subscribe, () => formatClock(new Date()), () => "");
  return <time suppressHydrationWarning>{now}</time>;
}
