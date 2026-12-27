import { useEffect, useRef } from "react";
import { clamp, reducedMotion } from "@/lib/motion";

const STOPS = [50, 75, 100, 125, 150];
const REF = 200;

const widthAt = (ws, wdth) => {
  const i = clamp(Math.floor((wdth - 50) / 25), 0, 3);
  return ws[i] + ((ws[i + 1] - ws[i]) * (wdth - STOPS[i])) / 25;
};

/**
 * A word that always fills its container exactly. Letters near the pointer get
 * wider and the others give way, using the width axis of the variable font.
 * On touch screens the scroll position takes the role of the pointer.
 */
export const FitWord = ({ text, className = "", intro = false }) => {
  const box = useRef(null);

  useEffect(() => {
    const el = box.current;
    const letters = [...el.children];
    const still = reducedMotion();
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let raf = 0, dead = false, seen = false, sizes = null, W = 0, fs = 0, mean = 100, introAt = 0;
    let px = null;
    const energy = letters.map(() => 0);

    const measure = () => {
      el.style.fontSize = `${REF}px`;
      sizes = letters.map(() => []);
      STOPS.forEach((s) => {
        letters.forEach((l) => { l.style.fontStretch = `${s}%`; });
        letters.forEach((l, i) => sizes[i].push(l.getBoundingClientRect().width / REF));
      });
    };

    const apply = () => {
      const max = energy.map((e) => e * 85);
      let lo = 50 - 85, hi = 150;
      const total = (b) => sizes.reduce((sum, ws, i) => sum + widthAt(ws, clamp(b + max[i], 50, 150)), 0) * fs;
      for (let k = 0; k < 18; k++) {
        const mid = (lo + hi) / 2;
        if (total(mid) > W) hi = mid; else lo = mid;
      }
      letters.forEach((l, i) => { l.style.fontStretch = `${clamp(lo + max[i], 50, 150).toFixed(2)}%`; });
    };

    const layout = () => {
      W = el.clientWidth;
      mean = W < 700 ? 72 : 96;
      fs = W / sizes.reduce((s, ws) => s + widthAt(ws, mean), 0);
      el.style.fontSize = `${fs}px`;
      apply();
    };

    const goal = (i, now) => {
      const mid = (i + 0.5) / letters.length;
      let at = px;
      if (introAt) {
        const t = (now - introAt) / 1900;
        if (t < 1) at = -0.25 + 1.5 * t; else introAt = 0;
      }
      if (at === null) return 0;
      const d = (at - mid) * Math.min(letters.length, 6);
      return Math.exp((-d * d) / 1.1);
    };

    const frame = (now) => {
      raf = 0;
      let moving = !!introAt;
      energy.forEach((e, i) => {
        const next = e + (goal(i, now) - e) * 0.09;
        if (Math.abs(next - e) > 0.0006) moving = true;
        energy[i] = next;
      });
      apply();
      if (moving && seen) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf && sizes && seen && !still) raf = requestAnimationFrame(frame); };

    const area = el.closest("[data-fitarea]") || el;
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width;
      wake();
    };
    const onLeave = () => { px = null; wake(); };
    const onScroll = () => {
      if (!seen) return;
      const r = el.getBoundingClientRect();
      px = clamp(1 - (r.top + r.height / 2) / window.innerHeight, 0, 1);
      wake();
    };

    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); });
    const ro = new ResizeObserver(() => { if (sizes && el.clientWidth !== W) layout(); });

    document.fonts.load(`800 ${REF}px "Anybody Variable"`, text).catch(() => {}).then(() => {
      if (dead) return;
      measure();
      layout();
      el.classList.add("ready");
      if (intro && !still) introAt = performance.now();
      io.observe(el);
      ro.observe(el);
      if (still) return;
      if (mouse) {
        area.addEventListener("pointermove", onMove);
        area.addEventListener("pointerleave", onLeave);
      } else window.addEventListener("scroll", onScroll, { passive: true });
    });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [text, intro]);

  return (
    <span className={`fit ${className}`} ref={box} aria-hidden="true">
      {[...text].map((ch, i) => <span key={i}>{ch === " " ? "\u00a0" : ch}</span>)}
    </span>
  );
};
