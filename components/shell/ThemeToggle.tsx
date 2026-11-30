"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY, type Theme } from "@/lib/minimal";

const subscribe = (notify: () => void) => {
  const watch = new MutationObserver(notify);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => watch.disconnect();
};
const current = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/**
 * The switch between grainy white and grainy gray: a circle half filled, the
 * plainest mark for light and dark. The theme lives on <html> (set before
 * first paint by the head script) and the visitor's choice is remembered.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, current, () => "light" as Theme);
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      aria-label={`Switch to ${next} mode`}
      onClick={() => {
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {}
      }}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d={theme === "dark" ? "M8 1a7 7 0 0 0 0 14z" : "M8 1a7 7 0 0 1 0 14z"} fill="currentColor" />
      </svg>
    </button>
  );
}
