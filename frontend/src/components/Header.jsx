import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Logo, SectionLink } from "@/components/Parts";
import { reducedMotion } from "@/lib/motion";

const LINKS = [["work", "Work"], ["skills", "What I do"], ["cv", "Timeline"]];

export const Header = () => {
  const { pathname } = useLocation();
  const [state, setState] = useState("top");
  const last = useRef(0);

  useEffect(() => {
    const on = () => {
      const y = window.scrollY, d = y - last.current;
      if (y < 40) setState("top");
      else if (d > 4) setState("away");
      else if (d < -4) setState("back");
      last.current = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    on();
    return () => window.removeEventListener("scroll", on);
  }, []);

  const home = () => pathname === "/" && window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });

  return (
    <header className={`bar ${state}`} data-testid="site-header">
      <Link className="tlogo" to="/" viewTransition preventScrollReset={pathname === "/"} onClick={home} aria-label="YNNCK, home" data-testid="nav-logo"><Logo className="ym" color="#1C0B4A" /></Link>
      <nav aria-label="Main">
        {LINKS.map(([id, text]) => <SectionLink key={id} to={id} data-testid={`nav-link-${id}`}>{text}</SectionLink>)}
      </nav>
      <SectionLink className="tcta" to="contact" data-testid="nav-cta-contact">Let’s talk</SectionLink>
    </header>
  );
};
