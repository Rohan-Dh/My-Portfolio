import type { loadGsap } from "@/lib/gsap-lazy";
import { scramble } from "./scramble";

type G = Awaited<ReturnType<typeof loadGsap>>["gsap"];

const on = (t: EventTarget, e: string, h: EventListener, o?: AddEventListenerOptions) => {
  t.addEventListener(e, h, o);
  return () => t.removeEventListener(e, h, o);
};

/** Magnetic pull (max 10px) on [data-magnetic]. Rect is cached on enter, never read per move. */
function magnetic(gsap: G) {
  let el: HTMLElement | null = null;
  let rect: DOMRect;
  let qx: (v: number) => void;
  let qy: (v: number) => void;
  const release = () => {
    if (el) gsap.to(el, { "--mx": 0, "--my": 0, duration: 0.5, ease: "elastic.out(1,0.5)" });
    el = null;
  };
  const clamp = (v: number) => Math.max(-10, Math.min(10, v));
  const offs = [
    on(document, "pointerover", ((e: PointerEvent) => {
      const next = (e.target as Element).closest<HTMLElement>("[data-magnetic]");
      if (next === el) return;
      release();
      if (!next) return;
      el = next;
      rect = next.getBoundingClientRect();
      qx = gsap.quickTo(next, "--mx", { duration: 0.3, ease: "power3.out" });
      qy = gsap.quickTo(next, "--my", { duration: 0.3, ease: "power3.out" });
    }) as EventListener),
    on(document, "pointermove", ((e: PointerEvent) => {
      if (!el) return;
      qx(clamp((e.clientX - (rect.left + rect.width / 2)) * 0.25));
      qy(clamp((e.clientY - (rect.top + rect.height / 2)) * 0.25));
    }) as EventListener, { passive: true }),
    on(window, "scroll", release, { passive: true }),
  ];
  return () => {
    release();
    offs.forEach((f) => f());
  };
}

/** Text scramble on hover and keyboard focus for [data-scramble] (single text node, mono, fixed width). */
function scrambleLinks() {
  const go = (e: Event) => {
    const el = (e.target as Element).closest?.("[data-scramble]");
    const node = el?.firstChild;
    if (node?.nodeType === 3 && el?.childNodes.length === 1) {
      // Keep the accessible name stable while the visible text scrambles.
      if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", node.nodeValue ?? "");
      scramble(node as Text);
    }
  };
  const offs = [on(document, "pointerover", go), on(document, "focusin", go)];
  return () => offs.forEach((f) => f());
}

/** 12px ring that follows the pointer; the native cursor is always kept. Created after the first pointermove. */
function cursor(gsap: G) {
  let ring: HTMLDivElement | undefined;
  let label: HTMLSpanElement;
  let qx: (v: number) => void;
  let qy: (v: number) => void;
  const state = (t: EventTarget | null) => {
    const el = (t as Element | null)?.closest?.("[data-cursor], a[href]");
    const s = el?.getAttribute("data-cursor") ?? (el ? "open" : "");
    if (ring) {
      ring.dataset.state = s;
      label.textContent = s === "decode" ? "" : s;
    }
  };
  const move = (e: PointerEvent) => {
    if (!ring) {
      ring = document.createElement("div");
      ring.className = "cursor-ring";
      ring.setAttribute("aria-hidden", "true");
      label = document.createElement("span");
      ring.append(label);
      document.body.append(ring);
      qx = gsap.quickTo(ring, "x", { duration: 0.2 });
      qy = gsap.quickTo(ring, "y", { duration: 0.2 });
      gsap.set(ring, { x: e.clientX, y: e.clientY });
    }
    ring.dataset.on = "true";
    qx(e.clientX);
    qy(e.clientY);
  };
  const offs = [
    on(document, "pointermove", move as EventListener, { passive: true }),
    on(document, "pointerover", ((e: PointerEvent) => state(e.target)) as EventListener),
    on(document.documentElement, "pointerleave", (() => ring && (ring.dataset.on = "false")) as EventListener),
  ];
  return () => {
    offs.forEach((f) => f());
    ring?.remove();
  };
}

export function initEffects(gsap: G) {
  const offs = [magnetic(gsap), scrambleLinks(), cursor(gsap)];
  return () => offs.forEach((f) => f());
}
