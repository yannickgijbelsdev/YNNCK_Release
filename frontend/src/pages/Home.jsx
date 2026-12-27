import { FitWord } from "@/components/FitWord";
import { Heading, SectionLink } from "@/components/Parts";
import { Logos } from "@/components/Logos";
import { Session } from "@/components/Session";
import { Work } from "@/components/Work";
import { useMeta } from "@/hooks/useMeta";
import { useExperiences } from "@/lib/api";
import { EMAIL, FACTS, SKILLS, STEPS } from "@/data/site";

const Skill = ({ s }) => {
  const inner = (
    <>
      <h3>{s.title}</h3>
      <div>
        <Logos ids={s.logos} />
        <p>{s.text}</p>
        <span className="slink">{s.link}</span>
      </div>
    </>
  );
  return s.href.startsWith("#")
    ? <SectionLink className="skill" to={s.href.slice(1)}>{inner}</SectionLink>
    : <a className="skill" href={s.href}>{inner}</a>;
};

export default function Home() {
  const exp = useExperiences();
  useMeta({ title: "YNNCK · Yannick Gijbels · Developer & broadcast engineer, Pelt", path: "/" });

  return (
    <main id="top">
      <section className="hero" data-fitarea data-testid="section-hero">
        <div className="htext">
          <h1 data-testid="hero-title"><span>Building</span> <span>stories.</span></h1>
          <p>I’m Yannick Gijbels. I build websites and web apps, keep radio stations on air and help companies with Microsoft 365.</p>
          <SectionLink className="btn" to="work">See my work</SectionLink>
        </div>
        <img className="hface" src="/img/portrait.webp" alt="Yannick Gijbels" width="752" height="781" fetchPriority="high" data-testid="hero-portrait" />
        <FitWord text="YNNCK" className="hword" intro />
      </section>

      <section className="work" id="work" data-testid="section-work">
        <div className="shead">
          <Heading lines={["Selected", "experiences"]} />
          <p>Projects and work I’ve been part of over the years.</p>
        </div>
        <Work q={exp} prefix="project-card" />
      </section>

      <section className="skills" id="skills" data-testid="section-skills">
        <div className="shead">
          <Heading lines={["Code, cloud", "and sound"]} />
          <p>Most of my work sits where IT and media meet.</p>
        </div>
        {SKILLS.map((s) => <Skill key={s.title} s={s} />)}
      </section>

      <section className="cv" id="cv" data-testid="section-cv">
        <div className="shead">
          <Heading lines={["Eleven years,", "many tracks"]} />
          <p>From radio host in 2015 to co-founding Koodh. Open a track to read what I did there.</p>
        </div>
        <Session />
        <dl className="facts">{FACTS.map((f) => <div key={f.title}><dt>{f.title}</dt><dd>{f.text}</dd></div>)}</dl>
      </section>

      <section className="contact" id="contact" data-fitarea data-testid="section-contact">
        <div className="cgrid">
          <div>
            <h2 className="cask">Got a project or an idea in mind? Drop me a line. A real person, no ticket numbers.</h2>
            <a className="btn" href={`mailto:${EMAIL}?subject=Project%20enquiry`} data-testid="contact-email-button">{EMAIL}</a>
          </div>
          <ol>{STEPS.map((s) => <li key={s.title}><b>{s.title}</b><span>{s.text}</span></li>)}</ol>
        </div>
        <a className="cword" href={`mailto:${EMAIL}?subject=Project%20enquiry`} aria-label="Let’s talk, send an e-mail"><FitWord text="LET’S TALK" /></a>
      </section>
    </main>
  );
}
