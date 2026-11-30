import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionPref } from "@/hooks/use-motion-pref";
import { useTokens } from "@/hooks/use-tokens";
import ShinyText from "./bits/ShinyText";

const INK = { "card-foreground": "hsl(26 45% 11%)", "sea-accent": "hsl(42 90% 46%)" };

type Phase = "static" | "decoding" | "lens";

const idle = () => new Promise<void>((res) => ("requestIdleCallback" in window ? requestIdleCallback(() => res(), { timeout: 1500 }) : setTimeout(res, 300)));

// Prerendered as the plain <picture>. After hydration (and once the photo has painted) a canvas ASCII layer decodes in
// over it; a lens reveals the real photo. Reduced motion keeps the photo only.
const PortraitLens = () => {
  const { motion, fine } = useMotionPref();
  const ink = useTokens(INK);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const api = useRef<{ open: () => void; close: () => void; stop: () => void; reset: () => void }>();
  const [phase, setPhase] = useState<Phase>("static");
  const [go, setGo] = useState(false);
  const [photo, setPhoto] = useState(false);
  const [hint, setHint] = useState("");

  // Build ASCII, run the decode sweep, then hand over to the lens.
  useEffect(() => {
    const el = img.current;
    const cv = canvas.current;
    if (!motion || !el || !cv) return;
    let dead = false;
    const offs: (() => void)[] = [];
    void (async () => {
      if (!el.complete) await new Promise((r) => el.addEventListener("load", r, { once: true }));
      await idle();
      const { createAscii } = await import("@/lib/ascii");
      if (dead) return;
      const ascii = createAscii(cv, el);
      setPhase("decoding");
      requestAnimationFrame(() => requestAnimationFrame(() => setGo(true)));
      const t = setTimeout(() => !dead && setPhase("lens"), 750);
      offs.push(() => clearTimeout(t));
      let dark = document.documentElement.classList.contains("dark");
      const mo = new MutationObserver(() => {
        const now = document.documentElement.classList.contains("dark");
        if (now !== dark) {
          dark = now;
          ascii.draw();
        }
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      let rt = 0;
      const ro = new ResizeObserver(() => {
        clearTimeout(rt);
        rt = window.setTimeout(ascii.rebuild, 150);
      });
      ro.observe(cv);
      offs.push(() => {
        mo.disconnect();
        ro.disconnect();
        clearTimeout(rt);
      });
    })().catch(() => !dead && setPhase("static"));
    return () => {
      dead = true;
      offs.forEach((f) => f());
      setPhase("static");
      setGo(false);
      setPhoto(false);
    };
  }, [motion]);

  // Lens: fine pointers follow the cursor (lerped in rAF, CSS vars only); coarse pointers get one serpentine sweep.
  useEffect(() => {
    const b = box.current;
    if (phase !== "lens" || !b) return;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let tr = 0;
    let cr = 0;
    let raf = 0;
    let rect: DOMRect | null = null;
    let used = false;
    let hintTimer = 0;
    const paint = () => {
      b.style.setProperty("--x", `${cx}px`);
      b.style.setProperty("--y", `${cy}px`);
      b.style.setProperty("--r", `${cr}px`);
      b.style.setProperty("--o", String(Math.min(1, cr / 30))); // ring and scanline fade with the radius, so nothing is left at rest
    };
    const tick = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cr += (tr - cr) * 0.2;
      paint();
      if (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5 || Math.abs(tr - cr) > 0.5) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        if (tr === 0) {
          cr = 0; // exact rest state
          paint();
        }
      }
    };
    const kick = () => (raf ||= requestAnimationFrame(tick));
    const radius = () => (b.clientWidth >= 300 ? 96 : 80);
    const diag = () => Math.hypot(b.clientWidth, b.clientHeight);
    const offs: (() => void)[] = [() => cancelAnimationFrame(raf), () => clearTimeout(hintTimer)];

    api.current = {
      open: () => {
        tx = cx = b.clientWidth / 2;
        ty = cy = b.clientHeight / 2;
        tr = diag();
        kick();
      },
      close: () => {
        tr = 0;
        kick();
      },
      reset: () => {
        cancelAnimationFrame(raf);
        raf = 0;
        tr = cr = 0;
        paint();
      },
      stop: () => {
        cancelAnimationFrame(raf);
        raf = 0;
      },
    };

    if (fine) {
      const enter = (e: PointerEvent) => {
        rect = b.getBoundingClientRect();
        tx = e.clientX - rect.left;
        ty = e.clientY - rect.top;
        if (cr < 1) {
          cx = tx;
          cy = ty;
        }
        tr = radius();
        if (!used) {
          used = true;
          setHint("decoded");
          clearTimeout(hintTimer);
          hintTimer = window.setTimeout(() => setHint("hover to decode"), 1500);
        }
        kick();
      };
      const move = (e: PointerEvent) => {
        rect ??= b.getBoundingClientRect();
        tx = e.clientX - rect.left;
        ty = e.clientY - rect.top;
        kick();
      };
      const leave = () => {
        tr = 0;
        kick();
      };
      const stale = () => (rect = null);
      b.addEventListener("pointerenter", enter);
      b.addEventListener("pointermove", move, { passive: true });
      b.addEventListener("pointerleave", leave);
      window.addEventListener("scroll", stale, { passive: true });
      window.addEventListener("resize", stale);
      offs.push(() => {
        b.removeEventListener("pointerenter", enter);
        b.removeEventListener("pointermove", move);
        b.removeEventListener("pointerleave", leave);
        window.removeEventListener("scroll", stale);
        window.removeEventListener("resize", stale);
      });
    } else {
      // Touch: when 60% in view, a 90px lens sweeps left to right and down, then grows to reveal the photo.
      const io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          io.disconnect();
          const w = b.clientWidth;
          const h = b.clientHeight;
          const pts = [[0.1, 0.15], [0.9, 0.15], [0.9, 0.5], [0.1, 0.5], [0.1, 0.85], [0.9, 0.85]].map(([x, y]) => [x * w, y * h]);
          const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
          const total = seg.reduce((a, c) => a + c, 0);
          const t0 = performance.now();
          const step = (t: number) => {
            const s = (t - t0) / 1000;
            if (s < 1.6) {
              let d = (s / 1.6) * total;
              let i = 0;
              while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
              const k = d / seg[i];
              cx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k;
              cy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k;
              cr = 90;
              paint();
              raf = requestAnimationFrame(step);
            } else if (s < 2) {
              cr = 90 + (diag() - 90) * ((s - 1.6) / 0.4);
              paint();
              raf = requestAnimationFrame(step);
            } else {
              raf = 0;
              setPhoto(true);
            }
          };
          raf = requestAnimationFrame(step);
        },
        { threshold: 0.6 },
      );
      io.observe(b);
      offs.push(() => io.disconnect());
    }
    setHint(fine ? "hover to decode" : "tap to toggle");
    return () => {
      offs.forEach((f) => f());
      api.current = undefined;
    };
  }, [phase, fine]);

  const toggle = useCallback(() => {
    api.current?.stop();
    if (photo) api.current?.reset(); // back to ASCII: the lens must start from rest
    setPhoto(!photo);
  }, [photo]);

  const cls = [
    "lens-box",
    phase === "decoding" && "is-decoding",
    phase === "decoding" && go && "decode-go",
    phase === "lens" && "is-ascii is-lens",
    photo && "is-photo",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <figure className="mx-auto w-full max-w-[320px] md:max-w-[280px] lg:max-w-[300px] xl:max-w-[420px]">
      <div className="poster">
        <p aria-hidden className="poster-title">
          Wanted
        </p>
        <div
          ref={box}
          className={`${cls} bg-[radial-gradient(circle_at_50%_30%,hsl(var(--primary)/0.22),transparent_70%)] bg-card`}
        >
          <picture>
            <source
              type="image/webp"
              srcSet="/images/rohan-portrait-640.webp 640w, /images/rohan-portrait-960.webp 960w"
              sizes="(min-width: 1280px) 420px, (min-width: 1024px) 300px, (min-width: 768px) 280px, 320px"
            />
            <img
              ref={img}
              src="/images/rohan-portrait-640.webp"
              alt="Portrait of Rohan Dhungana"
              width={640}
              height={722}
              // @ts-expect-error fetchpriority is valid HTML; React 18 types lag
              fetchpriority="high"
              decoding="async"
            />
          </picture>
          <canvas ref={canvas} aria-hidden="true" />
          <span className="lens-ring" aria-hidden />
          <span className="lens-scan" aria-hidden />
          {phase !== "static" && (
            <button
              type="button"
              aria-pressed={photo}
              aria-label={photo ? "Show ASCII portrait" : "Show original photo"}
              onClick={toggle}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && api.current?.open()}
              onBlur={() => !photo && api.current?.close()}
              className="absolute inset-0 z-[4] min-h-[44px] min-w-[44px] focus-visible:ring-inset focus-visible:ring-offset-0"
            />
          )}
        </div>
        <div aria-hidden className="poster-foot">
          <p className="font-display text-2xl leading-none md:text-3xl">Rohan Dhungana</p>
          <p className="mt-1 text-[13px]">Backend Developer</p>
          <p className="mt-2 font-display text-lg leading-tight">
            <ShinyText text="Bounty: one merged PR at a time" color={ink["card-foreground"]} shineColor={ink["sea-accent"]} speed={3} shineWidth={40} trigger="view" disabled={!motion} />
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em]">Online or offline</p>
        </div>
      </div>
      <figcaption className="mono-label mt-2 min-h-[1.5rem] text-center normal-case tracking-normal" aria-hidden>
        {phase === "lens" ? hint : ""}
      </figcaption>
    </figure>
  );
};

export default PortraitLens;
