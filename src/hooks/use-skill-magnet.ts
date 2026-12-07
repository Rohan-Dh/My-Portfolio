import { useEffect, type RefObject } from "react";

/** Magnetic token contents: no render loop, global pointer listener, or React updates. */
export function useSkillMagnet(ref: RefObject<HTMLElement>, enabled: boolean) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !enabled) return;
    let target: HTMLElement | null = null;
    let bounds: DOMRect | null = null;
    let frame = 0;
    let x = 0;
    let y = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      target?.style.removeProperty("--mag-x");
      target?.style.removeProperty("--mag-y");
      target = null;
      bounds = null;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const next = (event.target as Element).closest<HTMLElement>(".skills-token");
      if (!next || !root.contains(next)) return reset();
      if (next !== target) { reset(); target = next; }
      bounds ??= next.getBoundingClientRect();
      x = Math.max(-3, Math.min(3, (event.clientX - bounds.left - bounds.width / 2) * 0.07));
      y = Math.max(-3, Math.min(3, (event.clientY - bounds.top - bounds.height / 2) * 0.12));
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        target?.style.setProperty("--mag-x", `${x}px`);
        target?.style.setProperty("--mag-y", `${y}px`);
      });
    };
    const invalidate = () => { bounds = null; };
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", reset);
    root.addEventListener("keydown", reset);
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate);
    return () => {
      reset();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", reset);
      root.removeEventListener("keydown", reset);
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
    };
  }, [ref, enabled]);
}
