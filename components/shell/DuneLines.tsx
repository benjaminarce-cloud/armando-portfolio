/**
 * Contour lines, the way wind leaves them in sand.
 *
 * Seven offset curves in copper at a few percent opacity, drawn to stretch with
 * their box. Used behind the loader and the press band; decoration only, so it
 * is hidden from assistive technology.
 */
export default function DuneLines({ className = "" }: { className?: string }) {
  const lines = Array.from({ length: 7 }, (_, i) => {
    const y = 560 + i * 40 + i * i * 2;
    const d = 12 * i;
    return `M-20 ${y} C ${240 + d} ${y - 60}, ${460 + d} ${y + 60}, ${720 + d} ${y} S ${1180 + d * 1.2} ${y - 90}, 1460 ${y - 20}`;
  });

  return (
    <svg
      className={`dune-lines ${className}`}
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {lines.map((d) => (
          <path key={d} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}
