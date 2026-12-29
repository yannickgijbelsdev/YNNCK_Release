import { Link, useViewTransitionState } from "react-router-dom";
import { toCard } from "@/lib/api";

const Card = ({ c, prefix }) => {
  const morph = useViewTransitionState(c.to);
  return (
    <Link className="wcard" to={c.to} viewTransition data-testid={`${prefix}-${c.id}`}>
      <span className="wimg" style={morph ? { viewTransitionName: "project-image" } : undefined}>
        {c.img && <img src={c.img} alt="" loading="lazy" />}
      </span>
      <h3>{c.title}</h3>
      <span className="more">Read about this project</span>
    </Link>
  );
};

export const Work = ({ q, exclude, prefix }) => {
  if (q.isLoading) return <div className="wgrid" data-testid="experiences-loading">{[0, 1, 2, 3].map((i) => <div key={i} className="wcard"><span className="wimg" /><h3>&nbsp;</h3></div>)}</div>;
  if (q.isError)
    return (
      <p data-testid="experiences-error">
        The projects didn’t load. <button className="textbtn" onClick={() => q.refetch()} data-testid="experiences-retry">Try again</button>
      </p>
    );
  const cards = q.data.map(toCard).filter((c) => c.id !== exclude);
  if (!cards.length) return <p data-testid="experiences-empty">New projects are on their way.</p>;
  return <div className={`wgrid${cards.length % 2 ? " odd" : ""}`}>{cards.map((c) => <Card key={c.id} c={c} prefix={prefix} />)}</div>;
};
