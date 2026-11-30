import { useEffect, useRef } from "react";
import { roleWords } from "@/data/profile";
import { useMotionPref } from "@/hooks/use-motion-pref";

const GLYPHS = "01<>/{}";

// Prerendered as "Backend Developer". After hydration it decodes through the factual words every 3.5s.
const RoleCycler = () => {
  const { motion } = useMotionPref();
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!motion || !node) return;
    let i = 0;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(node);
    const decode = (to: string) => {
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 600);
        const n = Math.floor(p * to.length);
        node.textContent = to.slice(0, n) + [...to.slice(n)].map((c) => (c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const id = setInterval(() => {
      if (!visible || document.hidden) return;
      i = (i + 1) % roleWords.length;
      decode(roleWords[i]);
    }, 3500);
    return () => {
      clearInterval(id);
      cancelAnimationFrame(raf);
      io.disconnect();
      node.textContent = roleWords[0];
    };
  }, [motion]);

  return (
    <p className="mt-4 font-mono text-lg font-medium text-primary-strong sm:text-xl">
      <span className="sr-only">{roleWords[0]}</span>
      <span ref={el} aria-hidden className="inline-block min-h-[1.5em] min-w-[28ch] whitespace-nowrap">
        {roleWords[0]}
      </span>
    </p>
  );
};

export default RoleCycler;
