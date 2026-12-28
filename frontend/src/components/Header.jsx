import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Logo, SectionLink } from "@/components/Parts";
import { reducedMotion } from "@/lib/motion";

const LINKS = [["services", "Services"], ["work", "Projects"], ["cv", "Experience"]];

export const Header = () => {
  const { pathname } = useLocation();
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    window.addEventListener("scroll", on, { passive: true });
    on();
    return () => window.removeEventListener("scroll", on);
  }, []);

  const home = () => pathname === "/" && window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });

  return (
    <header className={`bar${solid ? " solid" : ""}`} data-testid="site-header">
      <Link className="brand" to="/" viewTransition preventScrollReset={pathname === "/"} onClick={home} aria-label="YNNCK, home" data-testid="nav-logo">
        <Logo className="ym" color="#ffffff" /><b>YNNCK</b>
      </Link>
      <nav aria-label="Main">
        {LINKS.map(([id, text]) => <SectionLink key={id} to={id} data-testid={`nav-link-${id}`}>{text}</SectionLink>)}
      </nav>
      <SectionLink className="btn small" to="contact" data-testid="nav-cta-contact">Contact</SectionLink>
    </header>
  );
};
