import { socials } from "@/lib/socials";

export const EMAIL = "a.mando.film@gmail.com";

/**
 * The bottom of every page, and the site's contact.
 *
 * There is no contact page: the address is the whole of it, so it is set as
 * large as the labels on the work and sits under every page. Nav's "Contact"
 * scrolls here from wherever you are.
 *
 * `scorpion` is where the footer's one scorpion crawls (components/scorpions).
 * It is passed in from the layout so this stays a server component.
 */
export default function SiteFooter({ scorpion }: { scorpion?: React.ReactNode }) {
  return (
    <footer id="contact" className="footer">
      <div className="frame">
        <a href={`mailto:${EMAIL}`} className="footer-email label">
          {EMAIL}
        </a>

        <div className="footer-row">
          <ul className="footer-socials">
            {socials.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noreferrer" className="footer-social">
                  <span>{s.name}</span>
                  <span className="footer-handle">{s.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-base">
          <span>© 2026 Armando Aguilar</span>
          <span>Mexicali — San Diego</span>
        </div>
      </div>

      {scorpion ? <div className="footer-scorpion">{scorpion}</div> : null}
    </footer>
  );
}
