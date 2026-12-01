import type { loadGsap } from "@/lib/gsap-lazy";

type Core = Awaited<ReturnType<typeof loadGsap>>;

/** Footer effects: Log Pose compass swing with the scroll. */
export function initFooter({ gsap }: Core, root: HTMLElement, fine: boolean) {
  const ctx = gsap.context(() => {});

  if (fine) {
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

  return () => {
    ctx.revert(); // reverts tweens and kills the ScrollTrigger; the needle returns to its static pose pointing at the CTA
    const label = root.querySelector<HTMLElement>("[data-tach-label]");
    if (label) label.dataset.redline = "true";
  };
}
