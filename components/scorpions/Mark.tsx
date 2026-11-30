/**
 * The scorpion, as a mark: one still glyph in one colour.
 *
 * Armando's brief is built on the scorpion, and the desert build had them
 * crawling across the screen. Here it is reduced to a sign — top-down, claws
 * forward, tail arched up one side — the way an agency's mark sits in its
 * nav. It inherits the text colour, so it works on any ground.
 */
/**
 * The scorpion's shapes alone, in a 100-unit box, for use inside another SVG
 * (the opener cuts its window from them). `color` paints lines and fills.
 */
export function ScorpionPaths({ color = "currentColor", weight = 1 }: { color?: string; weight?: number }) {
  return (
    <>
      <g fill="none" stroke={color} strokeLinecap="butt" strokeLinejoin="miter" strokeMiterlimit={8}>
        {/* Legs, four a side, jointed. */}
        <g strokeWidth={2.6 * weight}>
          <path d="M44 36 L34 31 L27 35" />
          <path d="M43.5 41 L31 40 L23 45" />
          <path d="M43.5 46 L31 49 L25 56" />
          <path d="M44 51 L34 56 L30 64" />
          <path d="M56 36 L66 31 L73 35" />
          <path d="M56.5 41 L69 40 L77 45" />
          <path d="M56.5 46 L69 49 L75 56" />
          <path d="M56 51 L66 56 L70 64" />
        </g>
        {/* The arms of the claws. */}
        <g strokeWidth={3.6 * weight}>
          <path d="M45.5 30 L38 26 L35 18" />
          <path d="M54.5 30 L62 26 L65 18" />
        </g>
        {/* The tail, arched up the right side. */}
        <path d="M50 72 L50 80 C50 86 54 90 60 90 C68 90 73 84 73 76 L73 62" strokeWidth={5 * weight} />
      </g>
      <g fill={color}>
        {/* Pincers. */}
        <path d="M35 19 L29.5 13 L30 4 L33.5 11 L36.5 12 L37 5 L39 13 L37.5 18 Z" />
        <path d="M65 19 L70.5 13 L70 4 L66.5 11 L63.5 12 L63 5 L61 13 L62.5 18 Z" />
        {/* Carapace, then the segmented body narrowing to the tail. */}
        <path d="M43 28 L57 28 L58 38 L42 38 Z" />
        <rect x="41" y="40" width="18" height="7" rx="2" />
        <rect x="41.5" y="49" width="17" height="7" rx="2" />
        <rect x="43" y="58" width="14" height="6.5" rx="2" />
        <rect x="45" y="66.5" width="10" height="5.5" rx="2" />
        {/* The sting, hooked back over. */}
        <path d="M70.5 62 L75.5 62 L76 57 C76 53 73 50.5 69.5 50 L71.5 53.5 C72 55.5 71 58 70.5 62 Z" />
      </g>
    </>
  );
}

export default function Mark({
  size = 28,
  className = "",
  weight = 1,
}: {
  size?: number;
  className?: string;
  /** Thickens the lines. */
  weight?: number;
}) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <ScorpionPaths weight={weight} />
    </svg>
  );
}
