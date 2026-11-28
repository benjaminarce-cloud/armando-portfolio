/**
 * Film grain over everything.
 *
 * One fixed layer, larger than the viewport, that jumps between five offsets
 * on a stepped animation — so the grain shimmers the way a projected print
 * does instead of sliding. It never takes a pointer event, and it holds still
 * for visitors who ask for reduced motion (see .grain in globals.css).
 */
export default function Grain() {
  return <div className="grain" aria-hidden="true" />;
}
