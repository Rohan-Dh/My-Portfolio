import { useEffect, useRef } from "react";
import { useEnhance } from "@/hooks/use-enhance";

/**
 * WebGL sand for a positioned parent (the parent is the host it fills and listens on). Only on capable desktops with a
 * fine pointer and motion on, after idle and near the viewport; otherwise nothing is mounted. Seeds: [x, y, amt, vx, vy].
 */
const SandField = ({ seeds, ambient = 1 }: { seeds: number[][]; ambient?: number }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { rich } = useEnhance();
  useEffect(() => {
    const c = ref.current;
    const host = c?.parentElement;
    if (!rich || !c || !host) return;
    let off = () => {};
    let dead = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      void import("@/effects/sand").then((m) => {
        if (!dead) off = m.initSand(c, host, seeds, ambient);
      }).catch(() => { /* static background */ });
    }, { rootMargin: "50% 0px" });
    io.observe(host);
    return () => {
      dead = true;
      io.disconnect();
      off();
    };
  }, [rich, seeds, ambient]);
  return rich ? <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full text-[hsl(var(--sand))]" /> : null;
};

export default SandField;
