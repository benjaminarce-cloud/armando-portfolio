/**
 * The few pieces of logic the minimal site has: the clock on the home page and
 * which theme a visit starts in.
 */

export type Theme = "light" | "dark";

/** Where the visitor's own choice of theme is remembered. */
export const THEME_KEY = "mando:theme";

/** The visitor's remembered choice if there is one, else what their system asks for. */
export const initialTheme = (stored: string | null, prefersDark: boolean): Theme =>
  stored === "light" || stored === "dark" ? stored : prefersDark ? "dark" : "light";

/**
 * The date and time where the visitor is, the way Supreme's home page gives
 * them: `11/29/2026 05:26pm PST` in San Diego, `08:26pm EST` in New York
 * (Armando: "si alguien está en nyc que salga esa hora"). Pass a zone to
 * read a particular place instead.
 */
export function formatClock(date: Date, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("month")}/${get("day")}/${get("year")} ${get("hour")}:${get("minute")}${get("dayPeriod").toLowerCase()} ${get("timeZoneName")}`;
}

/**
 * Runs before first paint (inlined in <head>): sets data-theme on <html> so the
 * page never flashes the wrong colours. Storage can throw in private modes;
 * then the system setting decides.
 */
export const THEME_GATE = `(function(){var s=null;try{s=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(e){}var d=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=(s==="light"||s==="dark")?s:(d?"dark":"light")})()`;

/** The four places, in the order the home page lists them. */
export const PAGES = [
  { href: "/work", label: "work" },
  { href: "/bts", label: "bts" },
  { href: "/about", label: "about" },
  { href: "/contact", label: "contact" },
] as const;

/** Where work enquiries go. */
export const EMAIL = "a.mando.film@gmail.com";
