import { useEffect, useRef, useState } from "react";
import { useIdleReady } from "@/hooks/use-enhance";
import { useMotionPref } from "@/hooks/use-motion-pref";
import { Waves } from "./Waves";
import GoingMerry from "./GoingMerry";

/**
 * Full-bleed interactive Liquid ASCII ocean with the Going Merry dynamically
 * heaving and pitching to match the real-time fluid wave surface.
 * SSR/no-JS safe: renders fixed-height ocean backdrop + static ship pose with zero layout shift.
 */
const LiquidSea = () => {
  const hostRef = useRef<HTMLDivElement>(null);
  const seaRef = useRef<HTMLCanvasElement>(null);
  const sprayRef = useRef<HTMLCanvasElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);
  const ready = useIdleReady();
  const { motion, fine } = useMotionPref();
  const [hinted, setHinted] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const seaCanvas = seaRef.current;
    const sprayCanvas = sprayRef.current;
    const shipEl = shipRef.current;
    if (!ready || !host || !seaCanvas || !sprayCanvas || !shipEl) return;

    let off = () => {};
    let dead = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        void import("@/effects/liquid-ascii").then((m) => {
          if (dead) return;
          off = m.initLiquidSea({
            host,
            seaCanvas,
            sprayCanvas,
            shipEl,
            interactive: motion,
            onInteract: () => setHinted(true),
          });
        }).catch(() => { /* retain the static SVG sea when the enhancement fails */ });
      },
      { rootMargin: "100px" },
    );
    io.observe(host);

    return () => {
      dead = true;
      io.disconnect();
      off();
    };
  }, [ready, motion]);

  return (
    <div
      ref={hostRef}
      data-footer-sea
      aria-hidden="true"
      className={`relative mt-6 h-[260px] w-full touch-pan-y select-none overflow-hidden sm:h-[290px] md:mt-8 md:h-[330px] ${
        motion && fine ? "cursor-grab active:cursor-grabbing" : ""
      }`}
      style={{
        background:
          "linear-gradient(180deg, transparent 0%, hsl(var(--footer-sea-deep) / 0.14) 55%, hsl(var(--footer-bg-deep)) 100%)",
      }}
    >
      <Waves className="absolute inset-x-0 bottom-0 h-32 opacity-35" />

      {/* Background & body Liquid ASCII sea */}
      <canvas ref={seaRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      {/* The Going Merry riding the sampled wave surface */}
      <div
        ref={shipRef}
        className="pointer-events-none absolute left-0 top-0 z-10 will-change-transform"
        style={{
          transformOrigin: "50% 81.5%",
          transform: "translate3d(18vw, 60px, 0) rotate(-0.03rad)",
        }}
      >
        <GoingMerry className="block h-auto w-[148px] drop-shadow-[0_12px_20px_rgba(0,0,0,0.48)] sm:w-[176px] md:w-[204px]" />
      </div>

      {/* Foreground ASCII wave-crest spray around the hull waterline */}
      <canvas ref={sprayRef} className="pointer-events-none absolute inset-0 z-20 h-full w-full" />

      {/* Subtle desktop-only cue that fades out once the visitor stirs the waves */}
      {motion && fine && (
        <p
          className={`pointer-events-none absolute bottom-3 right-4 z-30 hidden rounded-full border border-[hsl(var(--footer-border))] bg-[hsl(var(--footer-bg-deep)/0.78)] px-3 py-1 font-display text-[13px] tracking-[0.05em] text-tty-dim backdrop-blur-sm transition-opacity duration-500 md:block ${
            hinted ? "opacity-0" : "opacity-85"
          }`}
        >
          move cursor to ripple · double-click for a wave
        </p>
      )}
    </div>
  );
};

export default LiquidSea;
