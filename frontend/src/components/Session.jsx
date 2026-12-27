import { useEffect, useMemo, useRef, useState } from "react";
import { JOBS, KINDS } from "@/data/site";
import { Logos } from "@/components/Logos";
import { clamp, reducedMotion } from "@/lib/motion";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FIRST = 2015;
const month = (s) => { const [y, m] = s.split("-").map(Number); return (y - FIRST) * 12 + m - 1; };
const label = (m) => `${MONTHS[m % 12]} ${FIRST + Math.floor(m / 12)}`;

const today = new Date();
const NOW = (today.getFullYear() - FIRST) * 12 + today.getMonth() + 1;
const YEARS = Array.from({ length: Math.ceil(NOW / 12) }, (_, i) => FIRST + i);

const jobs = JOBS.map((j) => {
  const a = month(j.start), b = j.end ? month(j.end) + 1 : NOW;
  return { ...j, a, b, when: `${label(a)} – ${j.end ? label(b - 1) : "now"}` };
});

// A drawn waveform; the same job always gets the same shape.
const wave = (seed, bars) => {
  let s = seed * 7919 + 17, d = "";
  for (let i = 0; i < bars; i++) {
    s = (s * 16807) % 2147483647;
    const swell = 0.45 + 0.35 * Math.sin(i / 4.3 + seed) + 0.2 * Math.sin(i / 1.7 + seed * 2);
    const h = clamp(swell * (0.45 + 0.75 * (s / 2147483647)), 0.1, 0.92) * 40;
    d += `M${i + 0.25} ${20 - h / 2}h.5v${h}h-.5z`;
  }
  return d;
};

const Wave = ({ d, bars }) => <svg viewBox={`0 0 ${bars} 40`} preserveAspectRatio="none" aria-hidden="true"><path d={d} /></svg>;

const Track = ({ job, i, open, toggle }) => {
  const bars = Math.max(6, Math.round((job.b - job.a) * 1.4));
  const d = useMemo(() => wave(i + 1, bars), [i, bars]);
  const left = (job.a / NOW) * 100, width = ((job.b - job.a) / NOW) * 100;
  return (
    <li className={`tr k-${job.kind}${open ? " open" : ""}`} data-testid={`cv-item-${i}`}>
      <button className="tbtn" aria-expanded={open} aria-controls={`job-${i}`} onClick={toggle} style={{ "--l": `${left}%`, "--w": `${width}%` }}>
        <span className={`tname${left < 15 ? " inside" : ""}`}><b>{job.org}</b><span className="tdates">{job.when}</span></span>
        <span className="clip" data-a={job.a} data-b={job.b}>
          <Wave d={d} bars={bars} />
          <span className="played"><Wave d={d} bars={bars} /></span>
        </span>
      </button>
      <div className="tmore" id={`job-${i}`} inert={!open}>
        <div>
          <div className="tin">
            <Logos ids={job.logos} />
            <div><h3>{job.role}</h3><p className="twhen">{job.org}, {job.when}</p></div>
            <p>{job.text}{job.href && <> <a href={job.href}>{job.link}</a></>}</p>
          </div>
        </div>
      </div>
    </li>
  );
};

/** The CV as an audio session: every job is a clip, the playhead follows the scroll or the mouse. */
export const Session = () => {
  const [open, setOpen] = useState(-1);
  const ref = useRef(null), head = useRef(null), date = useRef(null), count = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const clips = [...el.querySelectorAll(".clip")].map((c) => ({ c, li: c.closest(".tr"), a: +c.dataset.a, b: +c.dataset.b }));
    let raf = 0, pos = 0, scrub = null, last = -1;

    const target = () => {
      if (scrub !== null) return scrub;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      return clamp((vh * 0.75 - r.top) / Math.max(1, Math.min(r.height, vh) * 0.85), 0, 1);
    };
    const paint = () => {
      const m = pos * NOW;
      head.current.style.left = `${pos * 100}%`;
      head.current.style.setProperty("--shift", `${-pos * 100}%`);
      clips.forEach(({ c, li, a, b }) => {
        c.style.setProperty("--p", `${(clamp((m - a) / (b - a), 0, 1) * 100).toFixed(2)}%`);
        li.classList.toggle("live", m >= a && m <= b);
      });
      const mm = Math.min(NOW - 1, Math.floor(m));
      if (mm === last) return;
      last = mm;
      const n = jobs.filter((j) => mm >= j.a && mm < j.b).length;
      date.current.textContent = label(mm);
      count.current.textContent = n === 1 ? "1 role" : `${n} roles at once`;
      count.current.hidden = n === 0;
    };
    const frame = () => {
      raf = 0;
      const t = target(), step = (t - pos) * 0.12;
      pos = Math.abs(t - pos) < 0.0004 ? t : pos + step;
      paint();
      if (pos !== t) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

    if (reducedMotion()) { pos = 1; paint(); return undefined; }
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      const r = head.current.parentElement.getBoundingClientRect();
      scrub = clamp((e.clientX - r.left) / r.width, 0, 1);
      wake();
    };
    const leave = () => { scrub = null; wake(); };
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    paint();
    wake();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <>
      <ul className="kinds" aria-label="Colours">{Object.entries(KINDS).map(([k, t]) => <li key={k} className={`k-${k}`}><i />{t}</li>)}</ul>
      <div className="ses" ref={ref} data-testid="cv-timeline">
        <div className="years" aria-hidden="true">
          {YEARS.map((y, i) => <span key={y} style={{ left: `${((i * 12) / NOW) * 100}%` }}>{y}</span>)}
        </div>
        <div className="phead" ref={head} aria-hidden="true"><span><b ref={date} /> <em ref={count} /></span></div>
        <ol className="tracks">
          {jobs.map((j, i) => <Track key={j.org} job={j} i={i} open={open === i} toggle={() => setOpen(open === i ? -1 : i)} />)}
        </ol>
      </div>
    </>
  );
};
