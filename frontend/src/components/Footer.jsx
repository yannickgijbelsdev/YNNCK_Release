import { Logo } from "@/components/Parts";
import { EMAIL } from "@/data/site";
import { reducedMotion } from "@/lib/motion";

export const Footer = () => (
  <footer className="foot" data-testid="site-footer">
    <Logo className="ym" color="#ffffff" />
    <span>© {new Date().getFullYear()} YNNCK, Yannick Gijbels</span>
    <a href={`mailto:${EMAIL}`} data-testid="footer-email-link">{EMAIL}</a>
    <button onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" })} data-testid="footer-back-to-top">Back to top</button>
  </footer>
);
