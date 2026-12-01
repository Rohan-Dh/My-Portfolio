import type { RefObject } from "react";
import { useMotionEffect } from "./use-gsap-motion";

const TARGETS = ".tl-dot, .tl-bullet, .tl-item .chip";

// Offset of n from root's top, via offsetTop (ignores reveal transforms; only read in measure, never on scroll).
const topWithin = (n: HTMLElement, root: HTMLElement) => {
  let y = 0;
  for (let e: HTMLElement | null = n; e && e !== root; e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
  return y + n.offsetHeight / 2;
};

/**
 * Scroll-scrubbed route line (.tl-fill). Dots, bullets and chips get data-reached="true" once the line has drawn past
 * them (and lose it when it retracts). Without motion nothing is touched, so the CSS default (everything reached) stays.
 */
export function useTimeline(root: RefObject<HTMLElement>) {
  useMotionEffect(({ gsap, ScrollTrigger }) => {
    const el = root.current;
    const fill = el?.querySelector<HTMLElement>(".tl-fill");
    const track = fill?.parentElement;
    if (!el || !fill || !track) return;
    el.classList.add("tl-anim");
    let height = 0;
    let items: { n: HTMLElement; y: number; on?: boolean }[] = [];

    const apply = (p: number) => {
      const y = p * height;
      for (const t of items) {
        const on = y >= t.y;
        if (on !== t.on) {
          t.on = on;
          t.n.dataset.reached = String(on);
        }
      }
    };
    // onUpdate can fire inside gsap.to() (trigger already past start), before `tween` is assigned: read progress from `this`.
    const tween = gsap.to(fill, {
      scaleY: 1,
      ease: "none",
      onUpdate() {
        apply(this.progress());
      },
      scrollTrigger: { trigger: el, start: "top 60%", end: "bottom 60%", scrub: 0.3 },
    });
    const measure = () => {
      height = track.offsetHeight;
      const top = track.offsetTop;
      items = Array.from(el.querySelectorAll<HTMLElement>(TARGETS)).map((n) => ({ n, y: topWithin(n, el) - top }));
      apply(tween.progress());
    };
    measure();
    ScrollTrigger.addEventListener("refresh", measure);
    return () => {
      ScrollTrigger.removeEventListener("refresh", measure);
      el.classList.remove("tl-anim");
      el.querySelectorAll<HTMLElement>("[data-reached]").forEach((n) => n.removeAttribute("data-reached"));
    };
  }, []);
}
