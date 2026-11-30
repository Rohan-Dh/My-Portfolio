const GLYPHS = "01<>/{}";
const running = new WeakMap<Text, () => void>();

const noise = (s: string) => [...s].map((c) => (c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");

/** Re-resolves a text node left to right. Length never changes, so fixed-width mono boxes do not shift. */
export function scramble(node: Text, ms = 400) {
  running.get(node)?.();
  const final = node.nodeValue ?? "";
  const t0 = performance.now();
  let raf = 0;
  const stop = () => {
    cancelAnimationFrame(raf);
    node.nodeValue = final;
    running.delete(node);
  };
  const tick = (t: number) => {
    const p = Math.min(1, (t - t0) / ms);
    const n = Math.floor(p * final.length);
    node.nodeValue = final.slice(0, n) + noise(final.slice(n));
    if (p < 1) raf = requestAnimationFrame(tick);
    else stop();
  };
  running.set(node, stop);
  raf = requestAnimationFrame(tick);
}

/** Three random glyph frames at 40ms, then the real letter (footer keycaps). */
export function flicker(node: Text) {
  running.get(node)?.();
  const final = node.nodeValue ?? "";
  let n = 0;
  const id = window.setInterval(() => {
    node.nodeValue = n++ < 3 ? noise(final) : final;
    if (n > 3) stop();
  }, 40);
  const stop = () => {
    clearInterval(id);
    node.nodeValue = final;
    running.delete(node);
  };
  running.set(node, stop);
}
