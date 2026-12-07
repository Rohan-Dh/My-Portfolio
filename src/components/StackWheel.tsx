import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { stackIcons } from "@/data/stack-icons";
import { skills } from "@/data/profile";
import { evidenceFor } from "@/lib/skill-evidence";
import { wrap } from "@/lib/layout";

/**
 * "Cargo hold": the stack as a ship's wheel. Logos ride a brass ring rising from the bottom; the one at the top is the
 * selected tech, enlarged and lit in its brand colour, with where it actually shows up (from profile.ts) beside it.
 * Turns on its own (motion on, on screen, not hovered/focused/dragged); drag anywhere on it to spin, tap a tile to
 * bring it up, or focus it and use the arrow keys.
 * Client-only (lazy, after load), so it can read layout freely.
 */
const N = stackIcons.length;
const STEP = 360 / N;
const skillName: Record<string, string> = { MySQL: "MySQL/MariaDB", MariaDB: "MySQL/MariaDB", Linux: "Linux (Arch)", "Django/DRF": "Django" };
const info = stackIcons.map((t) => {
  const name = skillName[t.name] ?? t.name;
  return { group: skills.find((g) => g.items.includes(name))?.group, where: evidenceFor(name) };
});
const ink = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6 ? "#14171f" : "#ffffff";
};
// Near-black brand colours would give no glow: lift them to a visible light.
const glowOf = (hex: string) => (["#000000", "#2D3748", "#003545", "#092E20"].includes(hex) ? "#d8c38a" : hex);
const mod = (n: number) => ((n % N) + N) % N;

const StackWheel = ({ motion }: { motion: boolean }) => {
  const [turn, setTurn] = useState(0); // unbounded, so the wheel always turns the short/forward way round
  const [intro, setIntro] = useState(motion); // spun back half a turn until first seen
  const [drag, setDrag] = useState<number | null>(null); // live extra rotation (deg) while dragging
  const [user, setUser] = useState(false); // announce changes only when the visitor caused them
  const root = useRef<HTMLDivElement>(null);
  const dragValue = useRef(0);
  const dragFrame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(dragFrame.current), []);
  const hold = useRef({ hover: false, x: 0, r: 1, moved: false, down: false, last: 0 }); // last: most recent user turn (autoplay waits 5 s)
  const active = mod(turn);
  const t = stackIcons[active];

  const go = (n: number) => {
    hold.current.last = Date.now();
    setUser(true);
    setTurn((v) => v + n);
  };

  // First view: turn into place. Then: advance every 3.2 s while visible and nobody is interacting.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let visible = false;
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) setIntro(false);
    }, { threshold: 0.35 });
    io.observe(el);
    if (motion)
      id = window.setInterval(() => {
        if (visible && !document.hidden && !hold.current.hover && !hold.current.down && Date.now() - hold.current.last > 5000 && !el.matches(":focus-visible") && !el.querySelector(":focus-visible")) {
          setUser(false);
          setTurn((v) => v + 1);
        } // keyboard focus pauses it; a mouse click doesn't
      }, 3200);
    return () => {
      io.disconnect();
      clearInterval(id);
    };
  }, [motion]);

  // Drag only starts after a few pixels, so a plain click still reaches the tile (capture would retarget it).
  const down = (e: RPointerEvent) => {
    if (e.button !== 0 || (e.target as Element).closest("a")) return; // the "shows up in" links stay plain links
    const rim = root.current?.querySelector<HTMLElement>(".wheel-rim"); // --R is an unresolved clamp(): measure the rim
    hold.current = { ...hold.current, x: e.clientX, r: rim ? rim.offsetWidth / 2 : 300, moved: false, down: true, last: Date.now() };
  };
  const move = (e: RPointerEvent) => {
    if (!hold.current.down) return;
    const dx = e.clientX - hold.current.x;
    if (!hold.current.moved) {
      if (Math.abs(dx) < 5) return;
      hold.current.moved = true;
      setDrag(0);
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    dragValue.current = (dx / hold.current.r) * (180 / Math.PI);
    dragFrame.current ||= requestAnimationFrame(() => {
      dragFrame.current = 0;
      root.current?.style.setProperty("--drag", `${dragValue.current}deg`);
    });
  };
  const up = (cancel = false) => {
    hold.current.down = false;
    if (!hold.current.moved) return;
    cancelAnimationFrame(dragFrame.current);
    dragFrame.current = 0;
    root.current?.style.setProperty("--drag", "0deg");
    const steps = cancel ? 0 : Math.round(dragValue.current / STEP);
    setDrag(null);
    if (steps) go(-steps); // dragging right brings tiles from the left to the top
  };

  const rot = -turn * STEP + (intro ? -180 : 0);
  return (
    <div
      ref={root}
      className={`wheel relative h-full ${drag !== null ? "is-dragging" : ""}`}
      tabIndex={0}
      aria-label="Tech stack wheel. Use the left and right arrow keys to turn it."
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          go(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={() => up()}
      onPointerCancel={() => up(true)}
      style={{ "--glow": glowOf(t.hex) } as CSSProperties}
    >
      <div className="wheel-glow pointer-events-none absolute inset-0" aria-hidden />

      {/* What the selected tech is and where it shows up */}
      <div className={`${wrap} relative z-10 pt-6`}>
      <div className="max-w-md" aria-live={user ? "polite" : "off"}>
        <p className="font-display text-[clamp(2.4rem,5vw,4rem)] leading-none text-foreground">{t.name}</p>
        {info[active].group && <p className="mono-label mt-2 text-muted-foreground">{info[active].group}</p>}
        {info[active].where.length > 0 && (
          <p className="mt-3 text-base text-muted-foreground">
            Shows up in{" "}
            {info[active].where.map((w, k) => (
              <span key={w.id}>
                {k > 0 && (k === info[active].where.length - 1 ? " and " : ", ")}
                <a href={`#${w.id}`} className="link-u text-foreground">
                  {w.label}
                </a>
              </span>
            ))}
            .
          </p>
        )}
      </div>
      </div>

      {/* The ring: decorative for assistive tech (the panel above and the list in the section carry the content) */}
      <div
        aria-hidden
        className="wheel-ring"
        style={{ "--rot": `${rot}deg` } as CSSProperties}
        onPointerOver={() => (hold.current.hover = true)} // resting on a tile pauses the turning
        onPointerOut={() => (hold.current.hover = false)}
      >
        <div className="wheel-rim" />
        {stackIcons.map((s, i) => {
          const on = i === active && drag === null;
          return (
            <div
              key={s.name}
              className={`wheel-item ${on ? "is-on" : ""}`}
              style={{ "--a": `${i * STEP}deg` } as CSSProperties}
              onClick={() => !hold.current.moved && i !== active && go(((i - active + N + N / 2) % N) - N / 2)}
            >
              <div className="wheel-tile" style={{ background: s.hex, color: ink(s.hex) }}>
                {s.d ? (
                  <svg viewBox="0 0 24 24" className="h-[55%] w-[55%]" fill="currentColor">
                    <path d={s.d} />
                  </svg>
                ) : (
                  <span className="font-display text-[0.22em] font-normal">{s.name}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StackWheel;
