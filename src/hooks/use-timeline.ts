import type { RefObject } from "react";
import { useMotionEffect } from "./use-gsap-motion";

/** Scroll-scrubbed route line (.tl-fill) and milestone dots (.tl-item.is-on). Static and fully drawn without motion. */
export function useTimeline(root: RefObject<HTMLElement>) {
  useMotionEffect(({ gsap, ScrollTrigger }) => {
    const el = root.current;
    const fill = el?.querySelector(".tl-fill");
    if (!el || !fill) return;
    el.classList.add("tl-anim");
    gsap.to(fill, { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 60%", end: "bottom 60%", scrub: 0.3 } });
    el.querySelectorAll(".tl-item").forEach((it) =>
      ScrollTrigger.create({ trigger: it, start: "top 55%", end: "bottom 45%", toggleClass: { targets: it, className: "is-on" } }),
    );
    return () => el.classList.remove("tl-anim");
  }, []);
}
