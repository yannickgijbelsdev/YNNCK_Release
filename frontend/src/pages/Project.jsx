import { useMemo } from "react";
import { useParams } from "react-router-dom";
import DOMPurify from "dompurify";
import { Heading, SectionLink } from "@/components/Parts";
import { Work } from "@/components/Work";
import { SITE, useMeta } from "@/hooks/useMeta";
import { imgUrl, useExperience, useExperiences } from "@/lib/api";
import { EMAIL } from "@/data/site";

const Back = () => <SectionLink className="pback" to="work" data-testid="project-back-link">Back to all work</SectionLink>;

const fmt = (d) => d && new Date(d).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

export default function Project() {
  const { id } = useParams();
  const a = useExperience(id);
  const list = useExperiences();
  const p = a.data;
  const { html, text } = useMemo(() => {
    if (!p?.body) return { html: "", text: "" };
    const bucket = p.image_url && `${p.image_url.split("/").slice(0, 4).join("/")}/`;
    const t = document.createElement("template");
    t.innerHTML = DOMPurify.sanitize(p.body);
    t.content.querySelectorAll("img").forEach((img) => {
      img.loading = "lazy";
      if (bucket && img.src.startsWith(bucket)) img.src = imgUrl(img.src, 1200);
      if (!img.alt) img.alt = p.title;
    });
    t.content.querySelectorAll(".clara-image-credit").forEach((n, i) => i === 0 && n.remove());
    return { html: t.innerHTML, text: (t.content.textContent || "").replace(/\s+/g, " ").trim() };
  }, [p]);

  const excerpt = p && (p.excerpt || list.data?.find((x) => x.id === p.id)?.excerpt);
  const desc = excerpt || (text ? (text.length > 158 ? `${text.slice(0, 155).replace(/\s+\S*$/, "")}…` : text) : undefined);
  const jsonLd = useMemo(() => p && ({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: desc,
    image: p.image_url ? [imgUrl(p.image_url, 1200)] : undefined,
    datePublished: p.published_at,
    inLanguage: "nl",
    url: `${SITE}/work/${p.id}`,
    author: { "@type": "Person", name: "Yannick Gijbels", url: `${SITE}/` },
    publisher: { "@type": "Person", name: "Yannick Gijbels" },
    isPartOf: { "@id": `${SITE}/#website` },
  }), [p, desc]);
  useMeta({
    title: p ? `${p.title} · YNNCK · Yannick Gijbels` : "YNNCK · Yannick Gijbels",
    description: desc,
    path: `/work/${id}`,
    image: imgUrl(p?.image_url, 1200) || undefined,
    type: p ? "article" : "website",
    jsonLd,
  });

  if (a.isLoading) return <main id="top" className="phead1 pstate" data-testid="project-loading">Loading…</main>;
  if (a.isError) {
    const gone = a.error?.response?.status === 404;
    return (
      <main id="top" className="phead1 pstate" data-testid={gone ? "project-not-found" : "project-error"}>
        <Back />
        <Heading as="h1" lines={[gone ? "Not found" : "Didn’t load"]} />
        <p>{gone ? "This project isn’t online any more." : "The project couldn’t be fetched right now."}</p>
        {!gone && <button className="btn" onClick={() => a.refetch()} data-testid="project-retry">Try again</button>}
      </main>
    );
  }

  const credit = p.image_attribution?.credit;
  return (
    <main id="top" data-testid={`project-page-${p.id}`}>
      <article>
        <header className="phead1">
          <Back />
          <Heading as="h1" key={p.id} lines={p.title.split(/(?<=\/)\s*/)} />
          {excerpt && <p>{excerpt}</p>}
          <time dateTime={p.published_at}>{fmt(p.published_at)}</time>
        </header>
        {p.image_url && (
          <figure className="pfig" data-testid="project-image">
            <img src={imgUrl(p.image_url, 1600)} style={{ backgroundImage: `url("${imgUrl(p.image_url, 800)}")` }} alt={p.title} fetchPriority="high" />
            {credit && <figcaption>© {credit}</figcaption>}
          </figure>
        )}
        <div className="pcopy">
          <div className="pbody" lang="nl" data-testid="project-body" dangerouslySetInnerHTML={{ __html: html }} />
          <a className="btn" href={`mailto:${EMAIL}?subject=${encodeURIComponent(`About ${p.title}`)}`} data-testid="project-email-button">Ask about this project</a>
        </div>
      </article>
      <section className="work" data-testid="section-more">
        <div className="shead"><Heading lines={["More work"]} /></div>
        <Work q={list} exclude={p.id} prefix="more-card" />
      </section>
    </main>
  );
}
