import { useEffect, useRef, useState, type RefObject } from "react";
import { profile } from "@/data/profile";
import { useMotionPref } from "@/hooks/use-motion-pref";
import "./SignalPortrait.css";

/** The scene covers the hero. Its controls are the pointer and native links, with no mode switches. */
export default function SignalPortrait({ hero }: { hero: RefObject<HTMLDivElement> }) {
  const { system } = useMotionPref();
  const image = useRef<HTMLImageElement>(null);
  const gpu = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLCanvasElement>(null);
  const [renderer, setRenderer] = useState<"fallback" | "static" | "webgl">("fallback");
  useEffect(() => {
    const host = hero.current, photo = image.current, canvas = gpu.current, fallback = still.current;
    if (!host || !photo || !canvas || !fallback) return;
    let cancelled = false, requested = false;
    let dispose = () => {};
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || requested) return;
      requested = true; observer.disconnect();
      void (async () => {
        await photo.decode();
        await document.fonts.ready;
        if (cancelled) return;
        const { mountHeroPortrait } = await import("@/effects/hero-portrait");
        if (cancelled) return;
        dispose = mountHeroPortrait(host, canvas, fallback, photo, system, (mode) => { if (!cancelled) setRenderer(mode); });
      })().catch(() => { if (!cancelled) setRenderer("fallback"); });
    }, { rootMargin: "100px" });
    observer.observe(host);
    return () => { cancelled = true; observer.disconnect(); dispose(); };
  }, [hero, system]);

  return (
    <figure className="hero-scene" data-renderer={renderer} onDragStartCapture={(event) => event.preventDefault()}>
      <div className="hero-scene-fallback">
        <picture className="hero-static-photo">
          <source type="image/webp" srcSet="/images/rohan-portrait-640.webp 640w, /images/rohan-portrait-960.webp 960w" sizes="100vw" />
          <img ref={image} src="/images/rohan-portrait-960.webp" alt={`Portrait of ${profile.name}`} width={640} height={722} draggable={false}
            // @ts-expect-error fetchpriority is valid HTML; React 18 types lag
            fetchpriority="high" decoding="async" />
        </picture>
        <div className="hero-static-lens" aria-hidden="true"><div className="hero-static-magnify"><span className="hero-static-photo hero-static-sharp" /></div></div>
        <span className="hero-static-rim" aria-hidden="true" />
      </div>
      <canvas key={system ? "reduced" : "animated"} ref={gpu} className="hero-scene-gpu" aria-hidden="true" />
      <canvas ref={still} className="hero-scene-still" aria-hidden="true" />
    </figure>
  );
}
