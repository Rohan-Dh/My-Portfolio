import { scramble } from "./scramble";

const on = (t: EventTarget, e: string, h: EventListener, o?: AddEventListenerOptions) => {
  t.addEventListener(e, h, o);
  return () => t.removeEventListener(e, h, o);
};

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

export const initEffects = scrambleLinks;
