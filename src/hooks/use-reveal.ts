import { useEffect } from "react";

// Replay entrances after an item leaves the viewport completely. Visible and focused content stays put.
export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    els.forEach((el) => {
      const sibs = Array.from(el.parentElement?.children ?? []).filter((c) => c.hasAttribute("data-reveal"));
      el.style.setProperty("--i", String(Math.min(sibs.indexOf(el), 6)));
    });
    const vh = window.innerHeight;
    els.forEach((el) => {
      if (!el.closest(".cv") && el.getBoundingClientRect().top < vh) {
        el.classList.add("is-visible");
      }
    });
    document.documentElement.classList.add("reveal-ready");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
          }
        }),
      { threshold: 0 },
    );
    // A separate exit boundary exceeds the bounded entrance offsets, so resetting a transform
    // cannot make an element intersect again and flicker at the viewport edge.
    const rearm = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && !entry.target.matches(":focus-within")) {
          entry.target.classList.remove("is-visible");
        }
      });
    }, { rootMargin: "32px 0px 32px 0px" });
    els.forEach((el) => { io.observe(el); rearm.observe(el); });
    return () => { io.disconnect(); rearm.disconnect(); };
  }, []);
}
