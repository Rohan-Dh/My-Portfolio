import { useEffect, useRef } from "react";
import { roleWords } from "@/data/profile";
import { useMotionPref } from "@/hooks/use-motion-pref";

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const letters = (node: HTMLElement, word: string) => {
  node.textContent = "";
  return [...word].map((ch) => {
    const s = document.createElement("span");
    s.className = "inline-block whitespace-pre";
    s.textContent = ch;
    node.appendChild(s);
    return s;
  });
};

// Prerendered as "Backend Developer". After hydration the word scatters into sand and the next one settles out of it.
const RoleCycler = () => {
  const { motion, fine } = useMotionPref();
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!motion || !fine || !node || !node.animate) return;
    let i = 0;
    let timer = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(node);
    const later = (fn: () => void, ms: number) => (timer = window.setTimeout(fn, ms));
    const hold = () =>
      later(() => {
        if (!visible || document.hidden) return hold();
        swap();
      }, 3500);
    const swap = () => {
      const r = node.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent("sand:burst", { detail: { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } }));
      let out = 0;
      letters(node, node.textContent ?? "").forEach((l, k) => {
        const delay = k * 22 + rand(0, 140);
        out = Math.max(out, delay);
        l.animate(
          [{ filter: "blur(0px)", opacity: 1, transform: "none" }, { filter: "blur(8px)", opacity: 0, transform: `translate(${rand(10, 40)}px, ${rand(-26, 10)}px) scale(1.3)` }],
          { duration: 600, delay, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" },
        );
      });
      later(() => {
        const word = roleWords[(i = (i + 1) % roleWords.length)];
        letters(node, word).forEach((l, k) =>
          l.animate(
            [{ filter: "blur(10px)", opacity: 0, transform: `translate(${rand(-30, -8)}px, ${rand(-8, 18)}px) scale(1.3)` }, { filter: "blur(0px)", opacity: 1, transform: "none" }],
            { duration: 750, delay: k * 28 + rand(0, 120), easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" },
          ),
        );
        later(() => {
          node.textContent = word; // back to one text node once settled
          hold();
        }, 750 + word.length * 28 + 140);
      }, out + 420);
    };
    hold();
    return () => {
      clearTimeout(timer);
      io.disconnect();
      node.textContent = roleWords[0];
    };
  }, [motion, fine]);

  return (
    <p className="mt-6 font-display text-[1.15rem] font-normal tracking-[0.02em] text-primary-strong sm:text-2xl">
      <span className="sr-only">{roleWords[0]}</span>
      <span aria-hidden className="inline-flex min-h-[1.5em] items-center whitespace-nowrap sm:min-w-[24ch]">
        <span ref={el}>{roleWords[0]}</span>
      </span>
    </p>
  );
};

export default RoleCycler;
