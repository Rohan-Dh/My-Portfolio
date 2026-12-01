import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ShipG } from "./Waves";
import { useMotionEffect } from "@/hooks/use-gsap-motion";
import { loadMotionPath } from "@/lib/gsap-lazy";
import { NODES, RAIL, bulletText, desktop, labelLines, mobile, note, stages, wrap, type Layout } from "./RequestFlow.data";

type Gsap = typeof import("gsap").gsap;
type Timeline = ReturnType<Gsap["timeline"]>;
type Delayed = ReturnType<Gsap["delayedCall"]>;

const ALL = NODES + 1; // lit count when every stage (nodes + rail) is on

interface SvgProps {
  layout: Layout;
  lit: number;
  sel: number | null;
  focus: number;
  onSelect: (i: number) => void;
  onMove: (i: number) => void;
  className: string;
}

const FlowSvg = ({ layout: L, lit, sel, focus, onSelect, onMove, className }: SvgProps) => {
  const keys = (i: number) => (e: KeyboardEvent<SVGGElement>) => {
    const next = L.vertical
      ? { ArrowDown: i + 1, ArrowUp: i - 1 }[e.key]
      : { ArrowRight: i + 1, ArrowLeft: i - 1 }[e.key];
    const target = e.key === "Home" ? 0 : e.key === "End" ? RAIL : next;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(i);
    } else if (target !== undefined && target >= 0 && target <= RAIL) {
      e.preventDefault();
      onMove(target);
      document.getElementById(`stage-${L.key}-${target}`)?.focus();
    }
  };

  const group = (i: number, children: ReactNode) => (
    <g
      key={i}
      id={`stage-${L.key}-${i}`}
      className="stage"
      role="button"
      tabIndex={focus === i ? 0 : -1}
      aria-pressed={sel === i}
      aria-label={`Stage ${i + 1}: ${stages[i].label}`}
      data-lit={lit > i}
      onClick={() => onSelect(i)}
      onKeyDown={keys(i)}
      onFocus={() => (sel === i ? onMove(i) : onSelect(i))}
    >
      {children}
    </g>
  );

  return (
    <svg viewBox={`0 0 ${L.w} ${L.h}`} role="group" aria-label="NestSMS request flow" className={`flow-svg ${className}`}>
      <path data-route d={L.route} fill="none" stroke="hsl(var(--input))" strokeWidth={2} strokeDasharray="4 4" />
      <path data-draw d={L.route} fill="none" stroke="hsl(var(--primary))" strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={0} />
      {/* Drawn before the cards on purpose: the ship sails through each card, behind it, and out the other side */}
      <g data-packet opacity={0} pointerEvents="none">
        <g transform="scale(1.5)">
          <ShipG />
        </g>
      </g>
      {L.ticks.map((d, i) => (
        <path key={d} d={d} fill="none" stroke={lit > i ? "hsl(var(--primary))" : "hsl(var(--input))"} strokeWidth={2} />
      ))}
      {stages.slice(0, NODES).map((s, i) => {
        const b = L.node(i);
        const labels = L.vertical ? labelLines(s.label, 30) : s.lines;
        const caps = wrap(s.caption, L.vertical ? 30 : 16);
        const cx = b.x + b.w / 2;
        const content = L.vertical ? (
          <>
            {labels.map((t, k) => (
              <text key={t} x={b.x + 14} y={b.y + 26 + k * 17} fontSize={14} fontFamily='"IM Fell English SC", "Fell Fallback", Georgia, serif'>
                {t}
              </text>
            ))}
            {caps.map((t, k) => (
              <text key={t} className="flow-cap" x={b.x + 14} y={b.y + 26 + labels.length * 17 + 8 + k * 17} fontSize={14} fontFamily='"IM Fell English", "Fell Body Fallback", Georgia, serif'>
                {t}
              </text>
            ))}
          </>
        ) : (
          <>
            {labels.map((t, k) => (
              <text key={t} x={cx} y={b.y + b.h / 2 + 5 - ((labels.length - 1) * 16) / 2 + k * 16} textAnchor="middle" fontSize={14} fontFamily='"IM Fell English SC", "Fell Fallback", Georgia, serif'>
                {t}
              </text>
            ))}
            {caps.map((t, k) => (
              <text key={t} className="flow-cap" x={cx} y={b.y + b.h + 24 + k * 18} textAnchor="middle" fontSize={14} fontFamily='"IM Fell English", "Fell Body Fallback", Georgia, serif'>
                {t}
              </text>
            ))}
          </>
        );
        return group(
          i,
          <>
            <rect className="flow-node" x={b.x} y={b.y} width={b.w} height={b.h} rx={10} />
            {content}
            {i === NODES - 1 && (
              <g className="flow-extra">
                <rect x={L.note.x} y={L.note.y} width={L.note.w} height={L.note.h} rx={8} fill="hsl(var(--muted))" stroke="hsl(var(--input))" strokeDasharray="4 3" />
                {note.map((t, k) => (
                  <text key={t} className="flow-note" x={L.note.x + L.note.w / 2} y={L.note.y + 19 + k * 17} textAnchor="middle" fontSize={13.5}>
                    {t}
                  </text>
                ))}
              </g>
            )}
          </>,
        );
      })}
      {group(
        RAIL,
        <>
          <rect className="flow-node" x={L.rail.x} y={L.rail.y} width={L.rail.w} height={L.rail.h} rx={14} />
          <text x={L.rail.x + L.rail.w / 2} y={L.rail.y + L.rail.h / 2 + 5} textAnchor="middle" fontSize={14} fontFamily='"IM Fell English SC", "Fell Fallback", Georgia, serif'>
            {stages[RAIL].label}
          </text>
        </>,
      )}
    </svg>
  );
};

const RequestFlow = () => {
  const root = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(ALL);
  const [sel, setSel] = useState<number | null>(null);
  const [focus, setFocus] = useState(0);
  const selRef = useRef<number | null>(null);
  const kill = useRef<() => void>();

  const select = (i: number) => {
    kill.current?.();
    selRef.current = i;
    setSel(i);
    setLit(ALL);
    setFocus(i);
  };

  // Packet travels the path when the diagram is 35% in view: plays once, loops up to 3 times, then rests lit.
  useMotionEffect(({ gsap }) => {
    const el = root.current;
    if (!el) return;
    let dead = false;
    let tl: Timeline | undefined;
    let delay: Delayed | undefined;
    let started = false;
    let plays = 0;
    setLit(0);

    const play = () => {
      const svg = Array.from(el.querySelectorAll("svg")).find((s) => s.getClientRects().length);
      const route = svg?.querySelector("[data-route]");
      const draw = svg?.querySelector("[data-draw]");
      const packet = svg?.querySelector("[data-packet]");
      if (!route || !draw || !packet) return setLit(ALL);
      plays++;
      setLit(0);
      // Where along the route each card's front edge sits (0..1). The ship lights a card as its bow reaches it, so the
      // highlight never runs ahead of or behind the ship (the cards are not evenly spaced along the route).
      const path = route as SVGPathElement;
      const vertical = svg!.getBoundingClientRect().height > svg!.getBoundingClientRect().width; // mobile layout runs top-down
      const total = path.getTotalLength();
      const marks = Array.from(svg!.querySelectorAll<SVGRectElement>(".stage .flow-node"))
        .slice(0, NODES)
        .map((r) => {
          const b = r.getBBox();
          const [fx, fy] = vertical ? [b.x + b.width / 2, b.y] : [b.x, b.y + b.height / 2]; // the edge the ship arrives at
          let best = 0;
          let bestD = Infinity;
          for (let k = 0; k <= 200; k++) {
            const pt = path.getPointAtLength((total * k) / 200);
            const d = Math.hypot(pt.x - fx, pt.y - fy);
            if (d < bestD) [bestD, best] = [d, k / 200];
          }
          return best;
        });
      let shown = 0;
      // The gold trail follows the ship exactly: driven from the ship's own progress, as an SVG attribute (a CSS
      // stroke-dashoffset tween is ignored for a unitless pathLength value, so the line only appeared at the end).
      draw.setAttribute("stroke-dashoffset", "1");
      tl = gsap.timeline({
        onComplete: () => {
          delay = gsap.delayedCall(1.5, () => (plays < 3 && selRef.current === null ? play() : setLit(ALL)));
        },
      });
      tl.set(packet, { opacity: 1 }, 0.5)
        .to(
          packet,
          {
            motionPath: { path, align: path, alignOrigin: [0.5, 0.5] },
            duration: 4.2,
            ease: "none",
            onUpdate() {
              const p = this.progress();
              draw.setAttribute("stroke-dashoffset", String(1 - p));
              const n = marks.filter((m) => p >= m - 0.005).length;
              if (n !== shown) setLit((shown = n));
            },
          },
          0.5,
        );
      tl.to(packet, { opacity: 0, duration: 0.2 }, 4.9)
        .call(() => setLit(ALL), [], 4.9)
        .to({}, { duration: 0.1 }, 5.4);
    };

    kill.current = () => {
      tl?.kill();
      delay?.kill();
      gsap.set(el.querySelectorAll("[data-packet]"), { opacity: 0 });
      el.querySelectorAll("[data-draw]").forEach((d) => d.setAttribute("stroke-dashoffset", "0"));
    };

    const prefetch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      prefetch.disconnect();
      loadMotionPath().catch(() => {});
    }, { rootMargin: "100% 0px" });
    const watch = new IntersectionObserver(([e]) => {
      if (!started && e.isIntersecting && selRef.current === null) {
        started = true;
        loadMotionPath()
          .then(() => !dead && play())
          .catch(() => setLit(ALL));
      }
      tl?.paused(!e.isIntersecting);
      delay?.paused(!e.isIntersecting);
    }, { threshold: 0.35 });
    prefetch.observe(el);
    watch.observe(el);

    return () => {
      dead = true;
      prefetch.disconnect();
      watch.disconnect();
      kill.current?.();
      kill.current = undefined;
      setLit(ALL);
    };
  }, []);

  const svgProps = { lit, sel, focus, onSelect: select, onMove: setFocus };

  return (
    <div ref={root} className="window" data-reveal>
      <div className="window-bar" aria-hidden>
        <i />
        <i />
        <i />
        <span className="ml-2">request.flow</span>
      </div>
      <div className="px-2 py-4 md:p-6">
        <FlowSvg layout={desktop} className="hidden w-full xl:block" {...svgProps} />
        <FlowSvg layout={mobile} className="mx-auto block w-full max-w-[440px] xl:hidden" {...svgProps} />
        <div className="mt-4 min-h-[5.5rem] rounded-md border border-border bg-muted p-4">
          {sel === null && <p className="text-muted-foreground">Select a stage to see what it covers.</p>}
          {/* Announced only when the visitor picks a stage, never during the autoplay */}
          <div role="status">
            {sel !== null && (
              <>
                <p className="mono-label">
                  Stage {sel + 1}: {stages[sel].label}
                </p>
                <p className="mt-1">{bulletText(sel)}</p>
              </>
            )}
          </div>
        </div>
        <ol className="flow-list mt-4 space-y-2 text-sm">
          {stages.map((s, i) => (
            <li key={s.label}>
              <strong>{s.label}.</strong> {s.caption} {bulletText(i)}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default RequestFlow;
