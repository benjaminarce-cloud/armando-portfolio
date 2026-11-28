/**
 * One copper band across the page, running the newest drop's names.
 *
 * The names come off the projects marked new, so it changes itself with each
 * drop. The track is the list twice over and slides by half its width, which
 * is what makes the loop seamless; the second copy is hidden from screen
 * readers so the names are read once. It stands still for reduced motion.
 */
export default function Ticker({ items }: { items: string[] }) {
  const run = items.map((item) => `${item}  +++  `).join("");

  return (
    <div className="ticker" role="marquee" aria-label={`New: ${items.join(", ")}`}>
      <div className="ticker-track">
        <span>{run}</span>
        <span aria-hidden="true">{run}</span>
      </div>
    </div>
  );
}
