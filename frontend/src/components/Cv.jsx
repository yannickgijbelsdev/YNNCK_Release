import { JOBS } from "@/data/site";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (s) => { const [y, m] = s.split("-"); return `${MONTHS[m - 1]} ${y}`; };

const current = JOBS.filter((j) => !j.end).sort((a, b) => b.start.localeCompare(a.start));
const earlier = JOBS.filter((j) => j.end).sort((a, b) => b.end.localeCompare(a.end));

const List = ({ title, jobs }) => (
  <div className="cvgroup">
    <h3>{title}</h3>
    <ol>
      {jobs.map((j) => (
        <li key={j.org} data-testid={`cv-item-${j.org.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
          <span className="when">{fmt(j.start)} – {j.end ? fmt(j.end) : "now"}</span>
          <div>
            <h4>{j.org}</h4>
            <p className="role">{j.role}</p>
            <p>{j.text}{j.href && <> <a href={j.href}>{j.link}</a></>}</p>
          </div>
        </li>
      ))}
    </ol>
  </div>
);

export const Cv = () => (
  <div data-testid="cv-timeline">
    <List title="Current roles" jobs={current} />
    <List title="Earlier roles" jobs={earlier} />
  </div>
);
