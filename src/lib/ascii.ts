// Canvas 2D ASCII renderer for the portrait. Sampled once, drawn once, redrawn only on theme/resize.
const RAMP = " .:-=+*#%@";

export interface Ascii {
  draw: () => void;
  rebuild: () => void;
}

export function createAscii(canvas: HTMLCanvasElement, img: HTMLImageElement): Ascii {
  let cols = 0;
  let rows = 0;
  let lum = new Float32Array(0); // -1 = transparent (skipped)

  const rebuild = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    cols = Math.min(Math.round(w / (w >= 340 ? 7 : 6)), 56);
    rows = Math.round(h / ((w / cols) * (12 / 7)));
    const off = document.createElement("canvas");
    off.width = cols;
    off.height = rows;
    const octx = off.getContext("2d", { willReadFrequently: true });
    if (!octx) return;
    octx.drawImage(img, 0, 0, cols, rows);
    const d = octx.getImageData(0, 0, cols, rows).data;
    lum = new Float32Array(cols * rows);
    for (let i = 0; i < lum.length; i++) {
      if (d[i * 4 + 3] < 51) {
        lum[i] = -1;
        continue;
      }
      const l = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
      lum[i] = Math.min(1, Math.pow(l, 0.8) * 1.15);
    }
    draw();
  };

  const draw = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx || !cols || !w) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const dark = document.documentElement.classList.contains("dark");
    const hsl = getComputedStyle(document.documentElement).getPropertyValue("--ascii").trim();
    const cw = w / cols;
    const ch = h / rows;
    ctx.font = `500 ${(ch * 0.9).toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    // Dark theme: lighter pixel = denser glyph. Light theme: darker pixel = denser glyph.
    for (let level = 1; level < RAMP.length; level++) {
      ctx.fillStyle = `hsl(${hsl} / ${(0.35 + (0.65 * level) / (RAMP.length - 1)).toFixed(2)})`;
      for (let i = 0; i < lum.length; i++) {
        if (lum[i] < 0) continue;
        const v = dark ? lum[i] : 1 - lum[i];
        if (Math.round(v * (RAMP.length - 1)) !== level) continue;
        ctx.fillText(RAMP[level], (i % cols) * cw + cw / 2, Math.floor(i / cols) * ch);
      }
    }
  };

  rebuild();
  return { draw, rebuild };
}
