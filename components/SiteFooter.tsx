import Mark from "@/components/scorpions/Mark";
import { socials } from "@/lib/socials";

export const EMAIL = "a.mando.film@gmail.com";

/**
 * The foot of every page, and the site's contact. The address is set large —
 * it is the one thing on the site that asks something of the visitor — and
 * everything else sits in one thin row under it.
 */
export default function SiteFooter() {
  return (
    <footer id="contact" className="footer">
      <div className="footer-contact">
        <p className="footer-ask">Contact</p>
        <a href={`mailto:${EMAIL}`} className="footer-email display">
          {EMAIL}
        </a>
      </div>

      <div className="footer-row">
        <span className="footer-legal">
          <Mark size={18} />
          © 2026 Armando Aguilar
        </span>
        <ul className="footer-socials">
          {socials.map((s) => (
            <li key={s.name}>
              <a href={s.href} target="_blank" rel="noreferrer" aria-label={`${s.name} (${s.handle})`} title={s.name}>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
                  <path d={s.path} />
                </svg>
              </a>
            </li>
          ))}
        </ul>
        <span className="footer-place">Mexicali — San Diego</span>
      </div>
    </footer>
  );
}
