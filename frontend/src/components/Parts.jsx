import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { mountYnnck } from "@/lib/ynnckLogo";
import { reducedMotion } from "@/lib/motion";
import { useInView } from "@/hooks/useInView";

export const Logo = ({ className, color }) => {
  const ref = useRef(null);
  useEffect(() => {
    const l = mountYnnck(ref.current, { color, weight: 16 });
    return () => l.stop();
  }, [color]);
  return <span className={className} ref={ref} />;
};

// Link to a section of the homepage: scrolls smoothly there, or opens the homepage first.
export const SectionLink = ({ to, children, ...rest }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const go = (e) => {
    if (pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    navigate(`/#${to}`, { preventScrollReset: true });
    document.getElementById(to)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
  };
  return <Link to={`/#${to}`} viewTransition onClick={go} {...rest}>{children}</Link>;
};

// Heading that stretches open the first time it comes into view.
export const Heading = ({ as: H = "h2", lines, ...rest }) => {
  const ref = useInView();
  return <H className="hd" ref={ref} {...rest}>{lines.map((l, i) => <span key={i}>{l}{i < lines.length - 1 ? " " : ""}</span>)}</H>;
};
