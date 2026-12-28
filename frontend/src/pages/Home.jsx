import { useEffect, useRef } from "react";
import { SectionLink } from "@/components/Parts";
import { LOGOS } from "@/data/logos";
import { Cv } from "@/components/Cv";
import { Work } from "@/components/Work";
import { useMeta } from "@/hooks/useMeta";
import { useExperiences } from "@/lib/api";
import { reducedMotion } from "@/lib/motion";
import { CLIENTS, EMAIL, FACTS, SERVICES, STEPS } from "@/data/site";

const MAIL = `mailto:${EMAIL}?subject=Project%20enquiry`;

const Hero = () => {
  const ref = useRef(null);
  // The backdrop moves a little slower than the page, which gives the hero depth.
  useEffect(() => {
    if (reducedMotion()) return undefined;
    let raf = 0;
    const on = () => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; ref.current?.style.setProperty("--y", `${Math.min(window.scrollY, 1200) * 0.18}px`); });
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section className="hero" ref={ref} data-testid="section-hero">
      <img className="scene" src="/img/hero.webp" alt="" fetchPriority="high" />
      <img className="face" src="/img/portrait.webp" alt="Yannick Gijbels" width="752" height="781" data-testid="hero-portrait" />
      <div className="wrap htext">
        <h1 data-testid="hero-title">Websites, IT and broadcast technology.</h1>
        <p>I’m Yannick Gijbels, co-founder of Koodh and founder of Koodh Media Group. I build websites and web apps, support companies with Microsoft 365 and keep radio stations on air.</p>
        <div className="actions">
          <SectionLink className="btn" to="contact">Discuss your project</SectionLink>
          <SectionLink className="btn line" to="work">View projects</SectionLink>
        </div>
      </div>
      <div className="clients">
        <div className="wrap">
          <p>Worked with</p>
          <ul>{CLIENTS.map((id) => <li key={id} className={`cl-${id}`}><img src={LOGOS[id].img} alt={LOGOS[id].name} /></li>)}</ul>
        </div>
      </div>
    </section>
  );
};

export default function Home() {
  const exp = useExperiences();
  useMeta({ title: "YNNCK · Yannick Gijbels · Developer & broadcast engineer, Pelt", path: "/" });

  return (
    <main id="top">
      <Hero />

      <section className="services" id="services" data-testid="section-services">
        <div className="wrap split">
          <div className="side">
            <h2>Services</h2>
            <p>Most of my work sits where IT and media meet.</p>
          </div>
          <div>
            {SERVICES.map((s) => (
              <article className="service" key={s.title}>
                <h3>{s.title}</h3>
                <div>
                  <p>{s.text}</p>
                  <a href={s.href}>{s.link}</a>
                </div>
                <ul>{s.points.map((x) => <li key={x}>{x}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="work" id="work" data-testid="section-work">
        <div className="wrap">
          <h2>Projects</h2>
          <Work q={exp} prefix="project-card" />
        </div>
      </section>

      <section className="cv" id="cv" data-testid="section-cv">
        <div className="wrap split">
          <div className="side">
            <h2>Experience</h2>
            <p>From radio host in 2015 to co-founding Koodh in 2026.</p>
            <dl>{FACTS.map((f) => <div key={f.title}><dt>{f.title}</dt><dd>{f.text}</dd></div>)}</dl>
          </div>
          <Cv />
        </div>
      </section>

      <section className="contact" id="contact" data-testid="section-contact">
        <div className="wrap">
          <div className="ctop">
            <div>
              <h2>Tell me about your project</h2>
              <p>You talk to me directly. No ticket numbers.</p>
            </div>
            <a className="btn" href={MAIL} data-testid="contact-email-button">{EMAIL}</a>
          </div>
          <ol>{STEPS.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        </div>
      </section>
    </main>
  );
}
