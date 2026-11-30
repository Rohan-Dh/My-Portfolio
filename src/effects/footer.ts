import type { loadGsap } from "@/lib/gsap-lazy";
import { flicker } from "./scramble";

type Core = Awaited<ReturnType<typeof loadGsap>>;

/** Footer effects: Log Pose compass swing, keycap flicker, row glow, tap/focus wave, idle wave. */
export function initFooter({ gsap }: Core, root: HTMLElement, fine: boolean) {
  const ctx = gsap.context(() => {});
  const caps = Array.from(root.querySelectorAll<HTMLElement>("[data-cap]"));
  const offs: (() => void)[] = [];

  const wave = (dy: string, stagger: number) =>
    ctx.add(() => gsap.fromTo(caps, { "--wy": "0px" }, { "--wy": dy, duration: 0.25, ease: "power2.out", stagger, yoyo: true, repeat: 1, overwrite: "auto" }));

  const mark = root.querySelector<HTMLElement>("[data-wordmark]");
  if (mark) {
    const click = () => wave("6px", 0.03);
    mark.addEventListener("click", click);
    offs.push(() => mark.removeEventListener("click", click));
  }
  const top = root.querySelector<HTMLElement>("[data-wave-trigger]");
  if (top) {
    const focus = () => wave("6px", 0.03);
    top.addEventListener("focus", focus);
    offs.push(() => top.removeEventListener("focus", focus));
  }

  if (fine) {
    let last: Element | null = null; // flicker once per cap entry, not on every re-dispatched pointerover
    const over = (e: PointerEvent) => {
      const cap = (e.target as Element).closest("[data-cap]");
      if (cap === last) return;
      last = cap;
      const g = cap?.querySelector("[data-glyph]")?.firstChild;
      if (g?.nodeType === 3) flicker(g as Text);
    };
    root.addEventListener("pointerover", over);
    offs.push(() => root.removeEventListener("pointerover", over));

    root.querySelectorAll<HTMLElement>(".wordmark-row").forEach((row) => {
      let rect: DOMRect | undefined;
      let raf = 0;
      let x = 0;
      const enter = () => (rect = row.getBoundingClientRect());
      const move = (e: PointerEvent) => {
        if (!rect) return;
        x = e.clientX - rect.left;
        raf ||= requestAnimationFrame(() => {
          row.style.setProperty("--mx", `${x}px`);
          raf = 0;
        });
      };
      row.addEventListener("pointerenter", enter);
      row.addEventListener("pointermove", move, { passive: true });
      offs.push(() => {
        row.removeEventListener("pointerenter", enter);
        row.removeEventListener("pointermove", move);
        cancelAnimationFrame(raf);
      });
    });

    const needle = root.querySelector<SVGElement>("[data-tach-needle]");
    const label = root.querySelector<HTMLElement>("[data-tach-label]");
    if (needle && label) {
      ctx.add(() => {
        const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top bottom",
          end: "bottom bottom",
          scrub: 0.3,
          onUpdate: (self) => (label.dataset.redline = String(self.progress > 0.98)),
        },
      });
      // The needle wanders, then settles on -135deg, which points at the CTA buttons (down-left of the dial).
      tl.fromTo(needle, { rotation: 150, svgOrigin: "50 50" }, { rotation: -160, svgOrigin: "50 50", ease: "none", duration: 0.8 }, 0).to(
        needle,
        { rotation: -135, svgOrigin: "50 50", ease: "none", duration: 0.2 },
      );
      });
      label.dataset.redline = "false";
    }
  }

  // Idle wave every 8s, only while the footer is on screen.
  let timer = 0;
  const io = new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = window.setInterval(() => wave("-4px", 0.02), 8000);
  });
  io.observe(root);
  offs.push(() => {
    io.disconnect();
    clearInterval(timer);
  });

  return () => {
    offs.forEach((f) => f());
    ctx.revert(); // reverts tweens and kills the ScrollTrigger; the needle returns to its static pose pointing at the CTA
    caps.forEach((c) => c.style.removeProperty("--wy"));
    const label = root.querySelector<HTMLElement>("[data-tach-label]");
    if (label) label.dataset.redline = "true";
  };
}
