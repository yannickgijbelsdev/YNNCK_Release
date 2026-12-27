import { useState } from "react";
import { Link, useViewTransitionState } from "react-router-dom";
import { toCard } from "@/lib/api";

const Panel = ({ c, open, onOpen, prefix }) => {
  const morph = useViewTransitionState(c.to);
  return (
    <Link className={`wp${open ? " open" : ""}`} to={c.to} viewTransition onPointerEnter={(e) => e.pointerType === "mouse" && onOpen()} onFocus={onOpen} data-testid={`${prefix}-${c.id}`}>
      <span className="wimg" style={morph ? { viewTransitionName: "project-image" } : undefined}>
        {c.img && <img src={c.img} alt="" loading="lazy" />}
      </span>
      <h3>{c.title.split(/(?<=\/)\s*/).map((t) => <span key={t}>{t} </span>)}</h3>
    </Link>
  );
};

const Row = ({ cards, prefix }) => {
  const [open, setOpen] = useState(0);
  return (
    <div className="wrow">
      {cards.map((c, i) => <Panel key={c.id} c={c} open={i === open} onOpen={() => setOpen(i)} prefix={prefix} />)}
    </div>
  );
};

export const Work = ({ q, exclude, prefix }) => {
  if (q.isLoading) return <div className="wrow" data-testid="experiences-loading">{[0, 1, 2, 3].map((i) => <div key={i} className={`wp skel${i ? "" : " open"}`}><span className="wimg" /><h3>&nbsp;</h3></div>)}</div>;
  if (q.isError)
    return (
      <p className="wmsg" data-testid="experiences-error">
        The projects didn’t load. <button onClick={() => q.refetch()} data-testid="experiences-retry">Try again</button>
      </p>
    );
  const cards = q.data.map(toCard).filter((c) => c.id !== exclude);
  if (!cards.length) return <p className="wmsg" data-testid="experiences-empty">New projects are on their way.</p>;
  const rows = [];
  for (let i = 0; i < cards.length; i += 4) rows.push(cards.slice(i, i + 4));
  return rows.map((r) => <Row key={r[0].id} cards={r} prefix={prefix} />);
};
