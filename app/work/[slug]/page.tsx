import Link from "@/components/shell/TransitionLink";
import { notFound } from "next/navigation";
import Breakdown from "@/components/Breakdown";
import SplitLabel from "@/components/work/SplitLabel";
import { clientById, isNew } from "@/lib/clients";
import { projects, projectBySlug } from "@/lib/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  return { title: project ? `${project.title} — Mando` : "Mando" };
}

/**
 * One shoot, whole.
 *
 * The masthead says who it was for, what it was, and what he did on it, with
 * the title set the size of the labels on Work. Then the work, and the way
 * back to its client's chapter. There is no next/previous: Work is the way
 * around the site, and a rail at the foot of a forty-frame gallery would be
 * pretending otherwise.
 */
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project) notFound();

  const client = clientById(project.client);
  const counts = project.media.reduce(
    (acc, m) => ({ ...acc, [m.kind]: acc[m.kind] + 1 }),
    { video: 0, photo: 0 }
  );
  const slate = [
    counts.video > 0 ? `${counts.video} ${counts.video === 1 ? "film" : "films"}` : null,
    counts.photo > 0 ? `${counts.photo} ${counts.photo === 1 ? "frame" : "frames"}` : null,
  ]
    .filter(Boolean)
    .join(", ");
  const notes = project.note ? (Array.isArray(project.note) ? project.note : [project.note]) : [];

  return (
    <article className="project">
      <header className="frame project-head">
        <Link href={`/work#${client.id}`} className="project-client">
          {client.label}
        </Link>
        <SplitLabel as="h1" text={project.title} className="project-title" />
        <div className="project-credit">
          {project.subject ? <p className="serif project-subject">{project.subject}</p> : null}
          <p className="meta">
            {project.role}, {project.year}
            {slate ? ` — ${slate}` : ""}
            {isNew(project) ? <span className="new-mark project-new">New</span> : null}
          </p>
        </div>

        {notes.map((para, i) => (
          <p key={i} className="project-note">
            {para}
          </p>
        ))}

        {project.link ? (
          <a href={project.link.href} target="_blank" rel="noreferrer" className="text-link project-link">
            {project.link.label}
          </a>
        ) : null}
      </header>

      <div className="frame project-work">
        <Breakdown project={project} />
      </div>

      <div className="frame project-back">
        <Link href={`/work#${client.id}`} className="text-link">
          More for {client.label}
        </Link>
      </div>
    </article>
  );
}
