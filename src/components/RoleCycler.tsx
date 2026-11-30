import { useEffect, useRef } from "react";
import { roleWords } from "@/data/profile";
import { useMotionPref } from "@/hooks/use-motion-pref";

// Prerendered as "Backend Developer". After hydration it backspaces the word and types the next one, terminal style.
const RoleCycler = () => {
  const { motion } = useMotionPref();
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!motion || !node) return;
    let i = 0;
    let timer = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(node);
    const later = (fn: () => void, ms: number) => (timer = window.setTimeout(fn, ms));
    const hold = () =>
      later(() => {
        if (!visible || document.hidden) return hold();
        erase();
      }, 3500);
    const erase = () => {
      const t = node.textContent ?? "";
      if (!t) return type(roleWords[(i = (i + 1) % roleWords.length)], 0);
      node.textContent = t.slice(0, -1);
      later(erase, 25);
    };
    const type = (word: string, n: number) => {
      node.textContent = word.slice(0, n);
      if (n < word.length) later(() => type(word, n + 1), 45);
      else hold();
    };
    hold();
    return () => {
      clearTimeout(timer);
      io.disconnect();
      node.textContent = roleWords[0];
    };
  }, [motion]);

  return (
    <p className="mt-6 font-mono text-lg font-medium text-primary-strong sm:text-xl">
      <span className="sr-only">{roleWords[0]}</span>
      <span aria-hidden className="inline-flex min-h-[1.5em] min-w-[28ch] items-center whitespace-nowrap">
        <span ref={el}>{roleWords[0]}</span>
        <span className="caret" />
      </span>
    </p>
  );
};

export default RoleCycler;
