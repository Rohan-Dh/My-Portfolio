// Canvas 2D ASCII renderer for the portrait. Sampled once, drawn once, redrawn only on theme / resize / fonts.ready.
// Ramp runs light to dense. Transparent pixels stay blank, luminance is stretched inside the subject, and a light
// Sobel edge term (25%) keeps the jaw, glasses and lapels readable.
const RAMP = " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
const EDGE = 0.25;
const BUCKETS = 6;

export interface Ascii {
  draw: () => void;
  rebuild: () => void;
}

export function createAscii(canvas: HTMLCanvasElement, img: HTMLImageElement): Ascii {
  let cols = 0;
  let rows = 0;
  let v = new Float32Array(0); // stretched luminance 0..1, -1 = transparent
  let edge = new Float32Array(0);

  const rebuild = (paint = true) => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    cols = Math.round(w / (w >= 340 ? 6 : 5.5));
    rows = Math.round(h / ((w / cols) * (10 / 6)));
    const off = document.createElement("canvas");
    off.width = cols;
    off.height = rows;
    const octx = off.getContext("2d", { willReadFrequently: true });
    if (!octx) return;
    octx.imageSmoothingQuality = "high";
    octx.drawImage(img, 0, 0, cols, rows);
    const d = octx.getImageData(0, 0, cols, rows).data;
    const n = cols * rows;
    const lum = new Float32Array(n);
    const opaque: number[] = [];
    for (let i = 0; i < n; i++) {
      if (d[i * 4 + 3] < 51) {
        lum[i] = -1;
        continue;
      }
      lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
      opaque.push(lum[i]);
    }
    opaque.sort((a, b) => a - b);
    const lo = opaque[Math.floor(opaque.length * 0.02)] ?? 0;
    const hi = opaque[Math.floor(opaque.length * 0.98)] ?? 1;
    const span = Math.max(0.05, hi - lo);
    v = new Float32Array(n);
    for (let i = 0; i < n; i++) v[i] = lum[i] < 0 ? -1 : Math.pow(Math.min(1, Math.max(0, (lum[i] - lo) / span)), 0.8);

    edge = new Float32Array(n);
    const at = (x: number, y: number) => {
      const val = v[Math.min(rows - 1, Math.max(0, y)) * cols + Math.min(cols - 1, Math.max(0, x))];
      return val < 0 ? 0 : val;
    };
    let max = 0.001;
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        if (v[y * cols + x] < 0) continue;
        const gx = at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1);
        const gy = at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1);
        const m = Math.hypot(gx, gy);
        edge[y * cols + x] = m;
        if (m > max) max = m;
      }
    for (let i = 0; i < n; i++) edge[i] /= max;
    if (paint) void draw();
  };

  let gen = 0;
  // chunked: yield between density buckets so the first paint never becomes one long task; a newer draw cancels it.
  const draw = async (chunked = false) => {
    const mine = ++gen;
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
    ctx.font = `500 ${(cw / 0.6).toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const last = RAMP.length - 1;
    // Dark theme: lighter pixel = denser glyph. Light theme: darker pixel = denser glyph.
    const dens = new Float32Array(v.length);
    for (let i = 0; i < v.length; i++) dens[i] = v[i] < 0 ? -1 : Math.min(1, (dark ? v[i] : 1 - v[i]) * (1 - EDGE) + edge[i] * EDGE * 1.4);
    for (let b = 0; b < BUCKETS; b++) {
      ctx.fillStyle = `hsl(${hsl} / ${(0.4 + (0.6 * b) / (BUCKETS - 1)).toFixed(2)})`;
      for (let i = 0; i < dens.length; i++) {
        const dv = dens[i];
        if (dv < 0.04) continue;
        if (Math.min(BUCKETS - 1, Math.floor(dv * BUCKETS)) !== b) continue;
        ctx.fillText(RAMP[Math.round(dv * last)], (i % cols) * cw + cw / 2, Math.floor(i / cols) * ch);
      }
      if (chunked && b < BUCKETS - 1) {
        await new Promise((r) => setTimeout(r));
        if (mine !== gen) return;
      }
    }
  };

  // Sample and paint in separate tasks so neither one becomes a long task.
  rebuild(false);
  setTimeout(() => void draw(true), 0);
  void document.fonts?.ready.then(() => void draw());
  return { draw: () => void draw(), rebuild: () => rebuild() };
}
