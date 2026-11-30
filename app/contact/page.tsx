import { EMAIL } from "@/lib/minimal";
import { socials } from "@/lib/socials";

export const metadata = { title: "Contact — Mando" };

/** Contact: his socials as marks, centred, and the address under them. */
export default function ContactPage() {
  return (
    <section className="frame contact" aria-label="Contact">
      <ul className="contact-icons">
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
      <a href={`mailto:${EMAIL}`} className="contact-email">
        {EMAIL}
      </a>
    </section>
  );
}
