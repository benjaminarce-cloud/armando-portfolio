import Image from "next/image";
import { article } from "@/lib/press";
import { photoSources } from "@/lib/projects";

/**
 * The article, as a cutting: paper-coloured, grained, a little askew, with the
 * paper's own headline, dek and byline as published and a link to read it in
 * full. The photo is the article's one image, which is his own.
 */
export default function Clipping() {
  const { src, ratio } = photoSources(article.photo, 1200);
  const [w, h] = ratio.split(":").map(Number);

  return (
    <article className="clipping">
      <header className="clipping-mast">
        <span className="clipping-outlet">{article.outlet}</span>
        <span className="clipping-meta">
          {article.section}, {article.dateLabel}
        </span>
      </header>
      <h2 className="clipping-headline">{article.headline}</h2>
      <p className="clipping-dek">{article.dek}</p>
      <figure className="clipping-figure">
        <Image src={src} alt={article.photoAlt} width={1200} height={Math.round((1200 * h) / w)} sizes="(min-width: 900px) 40vw, 90vw" />
      </figure>
      <footer className="clipping-foot">
        <span>By {article.byline}</span>
        <a href={article.href} target="_blank" rel="noreferrer" className="clipping-link">
          Read the full article
        </a>
      </footer>
    </article>
  );
}
