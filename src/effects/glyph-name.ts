import { GLYPHS } from "./scramble";

type P = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; h: number; g: string };

const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
const R = 90; // cursor influence radius (css px)

/**
 * Footer name as a matrix of code glyphs sampled from the real (hidden-on-ready) text, so the layout box never changes.
 * Interactive: the pointer pushes glyphs away, heats them to the accent colour and re-rolls them (the footer link scramble).
 * Touch and mouse share the interaction. Reduced motion / motion-off draws once.
 */
export function initGlyphName(root: HTMLElement, interactive: boolean) {
  const text = root.querySelector<HTMLElement>("[data-name-text]");
  const canvas = root.querySelector<HTMLCanvasElement>("canvas");
  const ctx = canvas?.getContext("2d");
  if (!text || !canvas || !ctx) return () => {};

  let pts: P[] = [];
  let step = 6;
  let w = 0;
  let h = 0;
  let raf = 0;
  let mx = -1e4;
  let my = -1e4;
  let inside = false;
  let visible = true;
  let fg = "";
  let accent = "";

  const build = () => {
    const css = getComputedStyle(root);
    fg = `hsl(${css.getPropertyValue("--tty-fg").trim()})`;
    accent = `hsl(${css.getPropertyValue("--tty-accent").trim()})`;
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = box.width;
    h = box.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Rasterise each visible row at its real DOM position into a 1x offscreen mask, then sample a grid.
    const tcss = getComputedStyle(text);
    const size = parseFloat(tcss.fontSize);
    if (size < 24) {
      delete root.dataset.ready;
      pts = [];
      ctx.clearRect(0, 0, w, h);
      return;
    }
    step = Math.max(2, Math.round(size / 34));
    const mask = document.createElement("canvas");
    mask.width = Math.ceil(w);
    mask.height = Math.ceil(h);
    const m = mask.getContext("2d", { willReadFrequently: true });
    if (!m) return;
    m.font = `${tcss.fontWeight} ${size}px ${tcss.fontFamily}`;
    m.textBaseline = "alphabetic";
    m.fillStyle = "#000";
    m.strokeStyle = "#000";
    m.lineJoin = "round";
    m.lineWidth = size * 0.035;
    for (const row of Array.from(text.children) as HTMLElement[]) {
      const r = row.getBoundingClientRect();
      const t = (row.textContent ?? "").toUpperCase();
      const mt = m.measureText(t);
      const asc = mt.fontBoundingBoxAscent;
      const desc = mt.fontBoundingBoxDescent;
      const x = r.left - box.left;
      const y = r.top - box.top + (r.height - asc - desc) / 2 + asc;
      m.fillText(t, x, y);
      m.strokeText(t, x, y); // thickens the display face's hairline strokes so every stroke holds a few glyph columns
    }
    const data = m.getImageData(0, 0, mask.width, mask.height).data;
    pts = [];
    for (let y = step / 2; y < mask.height; y += step)
      for (let x = step / 2; x < mask.width; x += step)
        if (data[((y | 0) * mask.width + (x | 0)) * 4 + 3] > 128) pts.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, h: 0, g: pick() });
    root.dataset.ready = "true";
    draw();
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.font = `700 ${Math.max(3, Math.round(step * 1.2))}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fg;
    ctx.globalAlpha = 0.9;
    for (const p of pts) if (p.h < 0.2) ctx.fillText(p.g, p.x, p.y);
    ctx.fillStyle = accent;
    for (const p of pts)
      if (p.h >= 0.2) {
        ctx.globalAlpha = 0.5 + 0.5 * p.h;
        ctx.fillText(p.g, p.x, p.y);
      }
    ctx.globalAlpha = 1;
  };

  const tick = () => {
    if (!visible || document.hidden) { raf = 0; return; }
    let live = inside;
    for (const p of pts) {
      if (inside) {
        const dx = p.x - mx;
        const dy = p.y - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < R * R && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = (1 - d / R) * 2.2;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
          p.h = 1;
          if (Math.random() < 0.12) p.g = pick();
        }
      }
      p.vx = (p.vx + (p.hx - p.x) * 0.05) * 0.86;
      p.vy = (p.vy + (p.hy - p.y) * 0.05) * 0.86;
      p.x += p.vx;
      p.y += p.vy;
      p.h *= 0.965;
      if (p.h > 0.01 || Math.abs(p.vx) + Math.abs(p.vy) > 0.02) live = true;
      else p.h = 0;
    }
    draw();
    raf = live ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => (raf ||= requestAnimationFrame(tick));

  const move = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    mx = e.clientX - b.left;
    my = e.clientY - b.top;
    inside = true;
    wake();
  };
  const leave = () => {
    inside = false;
    wake();
  };

  let ro: ResizeObserver | undefined;
  let mo: MutationObserver | undefined;
  let lastW = 0;
  const start = () => {
    if (dead) return;
    build();
    lastW = root.clientWidth;
    ro = new ResizeObserver(() => {
      if (Math.abs(root.clientWidth - lastW) < 1) return;
      lastW = root.clientWidth;
      build();
    });
    ro.observe(root);
    // Theme toggle swaps the footer's ink colours: rebuild so the glyphs repaint in the new ones.
    mo = new MutationObserver(build);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  };
  let dead = false;
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) { inside = false; cancelAnimationFrame(raf); raf = 0; }
  });
  visibility.observe(root);
  // A failed web-font load still builds (fallback face), it just samples that face instead.
  void document.fonts.load(`1em ${getComputedStyle(text).fontFamily}`).then(start, start);
  if (interactive) {
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerdown", move, { passive: true });
    root.addEventListener("pointerleave", leave);
    root.addEventListener("pointerup", leave);
    root.addEventListener("pointercancel", leave);
  }

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    visibility.disconnect();
    ro?.disconnect();
    mo?.disconnect();
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerdown", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointerup", leave);
    root.removeEventListener("pointercancel", leave);
    delete root.dataset.ready;
    ctx.clearRect(0, 0, w, h);
  };
}
