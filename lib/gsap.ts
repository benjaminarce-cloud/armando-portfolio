"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/**
 * GSAP, registered once.
 *
 * Every animated component imports from here rather than from "gsap" directly,
 * so the plugins are registered before anything uses them and there is one
 * place to see what the site loads. ScrollTrigger and SplitText have been free
 * since 3.13; nothing here needs a licence.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

/**
 * Whether the visitor asked for less motion. Read at the moment an effect
 * starts rather than once at load, so a change in system settings is honoured
 * on the next page.
 */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
