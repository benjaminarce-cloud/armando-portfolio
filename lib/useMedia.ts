"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether a media query matches, kept live. False on the server and on the
 * first client render, so the markup the server sent always hydrates; the
 * real answer arrives on the next frame.
 */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** A mouse or trackpad, a wide screen, and no request for less motion. */
export const POINTER_DESKTOP =
  "(hover: hover) and (min-width: 900px) and (prefers-reduced-motion: no-preference)";
