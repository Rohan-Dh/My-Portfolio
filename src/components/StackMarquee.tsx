import { useEffect, useRef, useState } from "react";
import { stackMarquee } from "@/data/profile";
import { useMotionPref } from "@/hooks/use-motion-pref";

const List = ({ dup = false }: { dup?: boolean }) => (
  <ul
    className="marquee-list"
    {...(dup ? { "aria-hidden": true, inert: "" } : { "aria-label": "Core stack" })}
  >
    {stackMarquee.map((t) => (
      <li key={t} className="flex items-center whitespace-nowrap font-mono text-sm">
        <span className="px-4">{t}</span>
        <span aria-hidden className="text-muted-foreground">
          /
        </span>
      </li>
    ))}
  </ul>
);

// Static wrapping list without JS or under reduced motion. With motion a second aria-hidden copy makes the loop seamless.
const StackMarquee = () => {
  const { motion } = useMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motion) return;
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [motion]);

  return (
    <div
      ref={ref}
      data-live={motion}
      data-paused={paused}
      className="marquee flex min-h-12 items-center overflow-hidden border-y border-border md:min-h-14"
    >
      <div className="marquee-track">
        <List />
        {/* Each half is 4 lists (~5000px+), wider than any screen up to 4K, so translateX(-50%) loops without a visible seam. */}
        {motion && Array.from({ length: 7 }, (_, i) => <List key={i} dup />)}
      </div>
    </div>
  );
};

export default StackMarquee;
