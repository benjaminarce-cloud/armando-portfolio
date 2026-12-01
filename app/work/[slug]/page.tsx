import Link from "@/components/shell/TransitionLink";
import { notFound } from "next/navigation";
import Breakdown from "@/components/Breakdown";
import { clientById, isNew } from "@/lib/clients";
import { pieceBySlug, pieces, SECTIONS } from "@/lib/pieces";
import { projectBySlug } from "@/lib/projects";

export function generateStaticParams() {
  return pieces().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const piece = pieceBySlug(slug);
  return { title: piece ? `${piece.title} — Mando` : "Mando" };
}

/**
 * One film, alone. Clicking a tile opens on the film itself, centred in the
 * screen and fitted to it (Armando: open it centred, not stretched to the
 * page); under it, who it was for, what it is, what he did on it, and the way
 * back to its section. A project's notes travel with its main film only.
 */
export default async function PiecePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const piece = pieceBySlug(slug);
  const project = piece ? projectBySlug(piece.project) : undefined;
  if (!piece || !project) notFound();

  const client = clientById(piece.client);
  const back = piece.client === SECTIONS[0] ? "/work" : `/work?client=${piece.client}`;
  const notes = piece.main && project.note ? (Array.isArray(project.note) ? project.note : [project.note]) : [];
  const film = { ...project, cover: piece.clip, media: [{ kind: "video" as const, slug: piece.clip }] };

  return (
    <article className="project">
      <div className="frame project-stage">
        <Breakdown project={film} />
      </div>

      <header className="frame project-head">
        <Link href={back} className="project-client">
          {client.label.toLowerCase()}
        </Link>
        <h1 className="project-title display">{piece.title}</h1>
        <div className="project-credit">
          {piece.subject ? <p className="project-subject">{piece.subject}</p> : null}
          <p className="meta">
            {piece.role}, {piece.year}
            {piece.main && isNew(project) ? <span className="new-mark project-new">New</span> : null}
          </p>
        </div>

        {notes.map((para, i) => (
          <p key={i} className="project-note">
            {para}
          </p>
        ))}

        {piece.main && project.link ? (
          <a href={project.link.href} target="_blank" rel="noreferrer" className="text-link project-link">
            {project.link.label}
          </a>
        ) : null}
      </header>

      <div className="frame project-back">
        <Link href={back} className="text-link">
          more for {client.label.toLowerCase()}
        </Link>
      </div>
    </article>
  );
}
