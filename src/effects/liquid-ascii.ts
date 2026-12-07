/**
 * 2D FLIP/PIC Liquid ASCII ocean simulation & wave-coupled ship buoyancy physics.
 *
 * Implements an interactive fluid tank rendered as density- and velocity-mapped ASCII glyphs
 * (modeled after React Bits Pro's Liquid Ascii: gravity, FLIP/PIC blend, pressure solver,
 * particle separation, auto-waves, cursor/touch push, and density character ramp), paired with
 * real-time waterline surface sampling that heaves and pitches the brig SVG hull.
 */

const CHARS = " ·:-~=+*#%@";
const FLUID_CELL = 0;
const AIR_CELL = 1;
const SOLID_CELL = 2;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

interface Palette {
  foam: string;
  mid: string;
  deep: string;
  bgDeep: string;
}

function readPalette(el: HTMLElement): Palette {
  const cs = getComputedStyle(el);
  const tok = (name: string, fb: string) => {
    const raw = cs.getPropertyValue(name).trim();
    return raw ? `hsl(${raw})` : fb;
  };
  return {
    foam: tok("--footer-sea-foam", "hsl(192 85% 84%)"),
    mid: tok("--footer-sea-mid", "hsl(199 78% 52%)"),
    deep: tok("--footer-sea-deep", "hsl(213 72% 30%)"),
    bgDeep: tok("--footer-bg-deep", "hsl(218 54% 7%)"),
  };
}

class FlipFluid {
  readonly fNumX: number;
  readonly fNumY: number;
  readonly fNumCells: number;
  readonly h: number;
  readonly fInvSpacing: number;
  readonly simW: number;
  readonly simH: number;

  readonly u: Float32Array;
  readonly v: Float32Array;
  readonly du: Float32Array;
  readonly dv: Float32Array;
  readonly prevU: Float32Array;
  readonly prevV: Float32Array;
  readonly s: Float32Array;
  readonly cellType: Int32Array;
  readonly particleDensity: Float32Array;
  particleRestDensity = 0;

  readonly numParticles: number;
  readonly particlePos: Float32Array;
  readonly particleVel: Float32Array;
  readonly particleRadius: number;
  readonly pInvSpacing: number;
  readonly pNumX: number;
  readonly pNumY: number;
  readonly pNumCells: number;
  readonly numCellParticles: Int32Array;
  readonly firstCellParticle: Int32Array;
  readonly cellParticleIds: Int32Array;

  constructor(aspect: number, fillHeight = 0.48) {
    this.fNumY = 26;
    this.fNumX = clamp(Math.round(this.fNumY * aspect), 40, 108);
    this.h = 1.0 / this.fNumY;
    this.fInvSpacing = 1.0 / this.h;
    this.simW = this.fNumX * this.h;
    this.simH = this.fNumY * this.h;
    this.fNumCells = this.fNumX * this.fNumY;

    this.u = new Float32Array(this.fNumCells);
    this.v = new Float32Array(this.fNumCells);
    this.du = new Float32Array(this.fNumCells);
    this.dv = new Float32Array(this.fNumCells);
    this.prevU = new Float32Array(this.fNumCells);
    this.prevV = new Float32Array(this.fNumCells);
    this.s = new Float32Array(this.fNumCells);
    this.cellType = new Int32Array(this.fNumCells);
    this.particleDensity = new Float32Array(this.fNumCells);

    // Solid side + floor walls; open ceiling so high splashes don't bounce off a lid
    for (let i = 0; i < this.fNumX; i++) {
      for (let j = 0; j < this.fNumY; j++) {
        const solid = i === 0 || i === this.fNumX - 1 || j === 0;
        this.s[i * this.fNumY + j] = solid ? 0.0 : 1.0;
      }
    }

    this.particleRadius = 0.34 * this.h;
    const dx = 2.0 * this.particleRadius;
    const dy = (Math.sqrt(3) / 2) * dx;
    const minX = this.h + this.particleRadius;
    const maxX = this.simW - this.h - this.particleRadius;
    const minY = this.h + this.particleRadius;
    const maxY = this.simH * fillHeight;

    const cols = Math.max(4, Math.floor((maxX - minX) / dx));
    const rows = Math.max(4, Math.floor((maxY - minY) / dy));
    this.numParticles = cols * rows;
    this.particlePos = new Float32Array(2 * this.numParticles);
    this.particleVel = new Float32Array(2 * this.numParticles);

    let p = 0;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        this.particlePos[2 * p] = minX + i * dx + (j % 2 === 0 ? 0 : this.particleRadius);
        this.particlePos[2 * p + 1] = minY + j * dy;
        p++;
      }
    }

    this.pInvSpacing = 1.0 / (2.2 * this.particleRadius);
    this.pNumX = Math.floor(this.simW * this.pInvSpacing) + 1;
    this.pNumY = Math.floor(this.simH * this.pInvSpacing) + 1;
    this.pNumCells = this.pNumX * this.pNumY;
    this.numCellParticles = new Int32Array(this.pNumCells);
    this.firstCellParticle = new Int32Array(this.pNumCells + 1);
    this.cellParticleIds = new Int32Array(this.numParticles);
  }

  private integrateParticles(
    dt: number,
    gravity: number,
    time: number,
    autoWave: boolean,
    mx: number,
    my: number,
    mvx: number,
    mvy: number,
    cursorRadius: number,
    cursorForce: number,
    shipSimX: number,
  ) {
    const r = cursorRadius * this.simH;
    const r2 = r * r;
    const rCore = r * 0.45;
    const rCore2 = rCore * rCore;
    const moveSpeed = Math.hypot(mvx, mvy);
    const hasCursor = mx >= 0;

    for (let i = 0; i < this.numParticles; i++) {
      let x = this.particlePos[2 * i];
      let y = this.particlePos[2 * i + 1];
      let vx = this.particleVel[2 * i];
      let vy = this.particleVel[2 * i + 1];

      vy += gravity * dt;

      if (autoWave) {
        // Gentle traveling ocean swell when idle so cursor-sculpted waves dominate immediately
        const waveDrive =
          Math.sin(x * 3.1 - time * 1.9) * 0.95 +
          Math.cos(x * 6.2 + time * 1.35) * 0.45 +
          Math.sin(x * 1.6 - time * 0.85) * 0.55;
        const depthFactor = clamp(y / (this.simH * 0.52), 0.15, 1.0);
        vy += waveDrive * depthFactor * dt * 2.1;
        vx += Math.cos(x * 3.1 - time * 1.9) * 0.28 * depthFactor * dt;
      }

      // Subtle vertical keel ripple beneath the brig (no horizontal self-braking wake)
      const dxShip = x - shipSimX;
      if (Math.abs(dxShip) < 0.16 && y > this.simH * 0.25 && y < this.simH * 0.56) {
        vy += Math.sin(dxShip * 18 - time * 5) * 0.35 * dt;
      }

      // Gentle cursor paddle + subtle directional ripple
      if (hasCursor) {
        const dx = x - mx;
        const dy = y - my;
        const d2 = dx * dx + dy * dy;

        if (d2 < r2) {
          const d = Math.sqrt(d2) + 1e-5;
          const falloff = 1.0 - d / r;

          // Subtle particle parting only while cursor is actively moving
          if (d2 < rCore2 && moveSpeed > 0.15) {
            const push = (rCore - d) * 0.14;
            x += (dx / d) * push;
            y += (dy / d) * push;
          }

          const radialPush = falloff * cursorForce * 0.04 * dt;
          const scoopUp = Math.abs(mvx) * 0.1 * falloff;
          vx += (mvx - vx) * falloff * 0.22 + (dx / d) * radialPush;
          vy += (mvy - vy) * falloff * 0.22 + (dy / d) * radialPush + scoopUp;
        } else if (moveSpeed > 0.25 && my > this.simH * 0.42 && my < this.simH * 0.88) {
          // Gentle surface wind-pull when sweeping the cursor just above the waterline
          const hDist = Math.abs(dx);
          if (hDist < r * 1.1 && y > this.simH * 0.28) {
            const w = (1.0 - hDist / (r * 1.1)) * clamp((y - this.simH * 0.28) / (this.simH * 0.28), 0, 1);
            vx += mvx * w * 0.11;
            vy += (mvy * 0.08 + Math.abs(mvx) * 0.07) * w;
          }
        }
      }

      // Gentle velocity damping keeps energy bounded
      vx *= 0.994;
      vy *= 0.994;

      x += vx * dt;
      y += vy * dt;

      const minX = this.h + this.particleRadius;
      const maxX = this.simW - this.h - this.particleRadius;
      const minY = this.h + this.particleRadius;
      const maxY = this.simH - this.particleRadius;

      if (x < minX) {
        x = minX;
        vx = Math.abs(vx) * 0.4;
      } else if (x > maxX) {
        x = maxX;
        vx = -Math.abs(vx) * 0.4;
      }
      if (y < minY) {
        y = minY;
        vy = 0;
      } else if (y > maxY) {
        y = maxY;
        vy = -Math.abs(vy) * 0.25;
      }

      this.particlePos[2 * i] = x;
      this.particlePos[2 * i + 1] = y;
      this.particleVel[2 * i] = clamp(vx, -12, 12);
      this.particleVel[2 * i + 1] = clamp(vy, -12, 12);
    }
  }

  private pushParticlesApart(iters: number) {
    this.numCellParticles.fill(0);
    for (let i = 0; i < this.numParticles; i++) {
      const xi = clamp(Math.floor(this.particlePos[2 * i] * this.pInvSpacing), 0, this.pNumX - 1);
      const yi = clamp(Math.floor(this.particlePos[2 * i + 1] * this.pInvSpacing), 0, this.pNumY - 1);
      this.numCellParticles[xi * this.pNumY + yi]++;
    }

    let first = 0;
    for (let i = 0; i < this.pNumCells; i++) {
      first += this.numCellParticles[i];
      this.firstCellParticle[i] = first;
    }
    this.firstCellParticle[this.pNumCells] = first;

    for (let i = 0; i < this.numParticles; i++) {
      const xi = clamp(Math.floor(this.particlePos[2 * i] * this.pInvSpacing), 0, this.pNumX - 1);
      const yi = clamp(Math.floor(this.particlePos[2 * i + 1] * this.pInvSpacing), 0, this.pNumY - 1);
      const cell = xi * this.pNumY + yi;
      this.firstCellParticle[cell]--;
      this.cellParticleIds[this.firstCellParticle[cell]] = i;
    }

    const minDist = 2.0 * this.particleRadius;
    const minDist2 = minDist * minDist;

    for (let iter = 0; iter < iters; iter++) {
      for (let i = 0; i < this.numParticles; i++) {
        const px = this.particlePos[2 * i];
        const py = this.particlePos[2 * i + 1];
        const pxi = Math.floor(px * this.pInvSpacing);
        const pyi = Math.floor(py * this.pInvSpacing);
        const x0 = Math.max(pxi - 1, 0);
        const y0 = Math.max(pyi - 1, 0);
        const x1 = Math.min(pxi + 1, this.pNumX - 1);
        const y1 = Math.min(pyi + 1, this.pNumY - 1);

        for (let xi = x0; xi <= x1; xi++) {
          for (let yi = y0; yi <= y1; yi++) {
            const cell = xi * this.pNumY + yi;
            const start = this.firstCellParticle[cell];
            const end = this.firstCellParticle[cell + 1];
            for (let k = start; k < end; k++) {
              const id = this.cellParticleIds[k];
              if (id === i) continue;
              const qx = this.particlePos[2 * id];
              const qy = this.particlePos[2 * id + 1];
              const dx = qx - px;
              const dy = qy - py;
              const d2 = dx * dx + dy * dy;
              if (d2 > minDist2 || d2 < 1e-8) continue;
              const d = Math.sqrt(d2);
              const s = (0.5 * (minDist - d)) / d;
              const sx = dx * s;
              const sy = dy * s;
              this.particlePos[2 * i] -= sx;
              this.particlePos[2 * i + 1] -= sy;
              this.particlePos[2 * id] += sx;
              this.particlePos[2 * id + 1] += sy;
            }
          }
        }
      }
    }
  }

  private transferVelocities(toGrid: boolean, flipRatio: number) {
    const n = this.fNumY;
    const h = this.h;
    const h1 = this.fInvSpacing;
    const h2 = 0.5 * h;

    if (toGrid) {
      this.prevU.set(this.u);
      this.prevV.set(this.v);
      this.du.fill(0);
      this.dv.fill(0);
      this.u.fill(0);
      this.v.fill(0);

      for (let i = 0; i < this.fNumCells; i++) {
        this.cellType[i] = this.s[i] === 0.0 ? SOLID_CELL : AIR_CELL;
      }
      for (let i = 0; i < this.numParticles; i++) {
        const xi = clamp(Math.floor(this.particlePos[2 * i] * h1), 0, this.fNumX - 1);
        const yi = clamp(Math.floor(this.particlePos[2 * i + 1] * h1), 0, this.fNumY - 1);
        const cell = xi * n + yi;
        if (this.cellType[cell] === AIR_CELL) this.cellType[cell] = FLUID_CELL;
      }
    }

    for (let comp = 0; comp < 2; comp++) {
      const dx = comp === 0 ? 0.0 : h2;
      const dy = comp === 0 ? h2 : 0.0;
      const f = comp === 0 ? this.u : this.v;
      const prevF = comp === 0 ? this.prevU : this.prevV;
      const d = comp === 0 ? this.du : this.dv;

      for (let i = 0; i < this.numParticles; i++) {
        const x = clamp(this.particlePos[2 * i], h, (this.fNumX - 1) * h);
        const y = clamp(this.particlePos[2 * i + 1], h, (this.fNumY - 1) * h);

        const x0 = Math.min(Math.floor((x - dx) * h1), this.fNumX - 2);
        const tx = (x - dx - x0 * h) * h1;
        const x1 = Math.min(x0 + 1, this.fNumX - 2);

        const y0 = Math.min(Math.floor((y - dy) * h1), this.fNumY - 2);
        const ty = (y - dy - y0 * h) * h1;
        const y1 = Math.min(y0 + 1, this.fNumY - 2);

        const sx = 1.0 - tx;
        const sy = 1.0 - ty;
        const d0 = sx * sy;
        const d1 = tx * sy;
        const d2 = tx * ty;
        const d3 = sx * ty;

        const nr0 = x0 * n + y0;
        const nr1 = x1 * n + y0;
        const nr2 = x1 * n + y1;
        const nr3 = x0 * n + y1;

        if (toGrid) {
          const pv = this.particleVel[2 * i + comp];
          f[nr0] += pv * d0;
          d[nr0] += d0;
          f[nr1] += pv * d1;
          d[nr1] += d1;
          f[nr2] += pv * d2;
          d[nr2] += d2;
          f[nr3] += pv * d3;
          d[nr3] += d3;
        } else {
          const offset = comp === 0 ? n : 1;
          const valid0 = this.cellType[nr0] !== AIR_CELL || this.cellType[nr0 - offset] !== AIR_CELL ? 1.0 : 0.0;
          const valid1 = this.cellType[nr1] !== AIR_CELL || this.cellType[nr1 - offset] !== AIR_CELL ? 1.0 : 0.0;
          const valid2 = this.cellType[nr2] !== AIR_CELL || this.cellType[nr2 - offset] !== AIR_CELL ? 1.0 : 0.0;
          const valid3 = this.cellType[nr3] !== AIR_CELL || this.cellType[nr3 - offset] !== AIR_CELL ? 1.0 : 0.0;

          const v = this.particleVel[2 * i + comp];
          const denom = valid0 * d0 + valid1 * d1 + valid2 * d2 + valid3 * d3;
          if (denom > 0.0) {
            const picV = (valid0 * d0 * f[nr0] + valid1 * d1 * f[nr1] + valid2 * d2 * f[nr2] + valid3 * d3 * f[nr3]) / denom;
            const corr =
              (valid0 * d0 * (f[nr0] - prevF[nr0]) +
                valid1 * d1 * (f[nr1] - prevF[nr1]) +
                valid2 * d2 * (f[nr2] - prevF[nr2]) +
                valid3 * d3 * (f[nr3] - prevF[nr3])) /
              denom;
            const flipV = v + corr;
            this.particleVel[2 * i + comp] = (1.0 - flipRatio) * picV + flipRatio * flipV;
          }
        }
      }

      if (toGrid) {
        for (let i = 0; i < f.length; i++) {
          if (d[i] > 0.0) f[i] /= d[i];
        }
        for (let i = 0; i < this.fNumX; i++) {
          for (let j = 0; j < this.fNumY; j++) {
            const solid = this.cellType[i * n + j] === SOLID_CELL;
            if (solid || (i > 0 && this.cellType[(i - 1) * n + j] === SOLID_CELL)) this.u[i * n + j] = 0;
            if (solid || (j > 0 && this.cellType[i * n + j - 1] === SOLID_CELL)) this.v[i * n + j] = 0;
          }
        }
      }
    }
  }

  private updateParticleDensity() {
    const n = this.fNumY;
    const h = this.h;
    const h1 = this.fInvSpacing;
    const h2 = 0.5 * h;
    const d = this.particleDensity;
    d.fill(0.0);

    for (let i = 0; i < this.numParticles; i++) {
      const x = clamp(this.particlePos[2 * i], h, (this.fNumX - 1) * h);
      const y = clamp(this.particlePos[2 * i + 1], h, (this.fNumY - 1) * h);

      const x0 = Math.floor((x - h2) * h1);
      const tx = (x - h2 - x0 * h) * h1;
      const x1 = Math.min(x0 + 1, this.fNumX - 2);

      const y0 = Math.floor((y - h2) * h1);
      const ty = (y - h2 - y0 * h) * h1;
      const y1 = Math.min(y0 + 1, this.fNumY - 2);

      const sx = 1.0 - tx;
      const sy = 1.0 - ty;

      if (x0 < this.fNumX && y0 < this.fNumY) d[x0 * n + y0] += sx * sy;
      if (x1 < this.fNumX && y0 < this.fNumY) d[x1 * n + y0] += tx * sy;
      if (x1 < this.fNumX && y1 < this.fNumY) d[x1 * n + y1] += tx * ty;
      if (x0 < this.fNumX && y1 < this.fNumY) d[x0 * n + y1] += sx * ty;
    }

    if (this.particleRestDensity === 0.0) {
      let sum = 0.0;
      let count = 0;
      for (let i = 0; i < this.fNumCells; i++) {
        if (this.cellType[i] === FLUID_CELL) {
          sum += d[i];
          count++;
        }
      }
      if (count > 0) this.particleRestDensity = sum / count;
    }
  }

  private solveIncompressibility(iters: number, overRelaxation: number) {
    const n = this.fNumY;
    for (let iter = 0; iter < iters; iter++) {
      for (let i = 1; i < this.fNumX - 1; i++) {
        for (let j = 1; j < this.fNumY - 1; j++) {
          const center = i * n + j;
          if (this.cellType[center] !== FLUID_CELL) continue;
          const left = (i - 1) * n + j;
          const right = (i + 1) * n + j;
          const bottom = i * n + j - 1;
          const top = i * n + j + 1;

          const sx0 = this.s[left];
          const sx1 = this.s[right];
          const sy0 = this.s[bottom];
          const sy1 = this.s[top];
          const s = sx0 + sx1 + sy0 + sy1;
          if (s === 0.0) continue;

          let div = this.u[right] - this.u[center] + this.v[top] - this.v[center];
          if (this.particleRestDensity > 0.0) {
            const compression = this.particleDensity[center] - this.particleRestDensity;
            if (compression > 0.0) div -= 1.0 * compression;
          }

          const p = (-div / s) * overRelaxation;
          this.u[center] -= sx0 * p;
          this.u[right] += sx1 * p;
          this.v[center] -= sy0 * p;
          this.v[top] += sy1 * p;
        }
      }
    }
  }

  step(
    dt: number,
    time: number,
    mx: number,
    my: number,
    mvx: number,
    mvy: number,
    shipSimX: number,
  ) {
    const subSteps = 2;
    const subDt = dt / subSteps;
    for (let s = 0; s < subSteps; s++) {
      this.integrateParticles(subDt, -18.0, time, true, mx, my, mvx, mvy, 0.19, 32.0, shipSimX);
      this.pushParticlesApart(2);
      this.transferVelocities(true, 0.38);
      this.updateParticleDensity();
      this.solveIncompressibility(10, 1.55);
      this.transferVelocities(false, 0.38);
    }
  }

  /** Spawns a divergence-balanced rolling wave crest + outward swells from a double-click point. */
  makeWave(normX: number, normY: number) {
    const cx = normX * this.simW;
    const cy = Math.min(normY * this.simH, 0.42 * this.simH);
    const rx = 0.68 * this.simH;
    const ry = 0.48 * this.simH;
    for (let i = 0; i < this.numParticles; i++) {
      const dx = this.particlePos[2 * i] - cx;
      const dy = this.particlePos[2 * i + 1] - cy;
      const adx = Math.abs(dx);
      if (adx >= rx || Math.abs(dy) >= ry) continue;

      const nx = adx / rx; // 0 at center -> 1 at edge
      const wy = 1.0 - Math.abs(dy) / ry;
      // Positive lift at center, negative trough on flanks so incompressible solver preserves a huge rolling wave
      const waveV = Math.cos(nx * Math.PI * 1.15) * 9.5 * wy;
      const waveU = Math.sign(dx || 1) * Math.sin(nx * Math.PI) * 5.8 * wy;

      this.particleVel[2 * i] = clamp(this.particleVel[2 * i] + waveU, -12, 12);
      this.particleVel[2 * i + 1] = clamp(this.particleVel[2 * i + 1] + waveV, -12, 12);
    }
  }

  sampleHullForces(
    shipSimX: number,
    shipSimY: number,
    hullSimSpan: number,
  ): { avgU: number; avgV: number; count: number } {
    const halfW = this.simW * 0.5;
    const reachX = hullSimSpan * 0.7;
    let sumU = 0;
    let sumV = 0;
    let count = 0;

    for (let i = 0; i < this.numParticles; i++) {
      let dx = this.particlePos[2 * i] - shipSimX;
      if (dx > halfW) dx -= this.simW;
      else if (dx < -halfW) dx += this.simW;
      if (Math.abs(dx) > reachX) continue;

      const dy = this.particlePos[2 * i + 1] - shipSimY;
      // Sample only the surface/crest layer right around the hull waterline (avoids deep return eddies)
      if (dy < -0.07 || dy > 0.24) continue;

      sumU += this.particleVel[2 * i];
      sumV += this.particleVel[2 * i + 1];
      count++;
    }

    return {
      avgU: count > 0 ? sumU / count : 0,
      avgV: count > 0 ? sumV / count : 0,
      count,
    };
  }

  private readonly sampledDensity = { density: 0, speed: 0 };

  sampleDensity(nx: number, ny: number): { density: number; speed: number } {
    const x = clamp(nx * this.simW, this.h * 0.5, this.simW - this.h * 0.5);
    const y = clamp(ny * this.simH, this.h * 0.5, this.simH - this.h * 0.5);
    const n = this.fNumY;
    const h = this.h;
    const h1 = this.fInvSpacing;
    const h2 = 0.5 * h;

    const x0 = clamp(Math.floor((x - h2) * h1), 0, this.fNumX - 2);
    const y0 = clamp(Math.floor((y - h2) * h1), 0, this.fNumY - 2);
    const tx = clamp((x - h2 - x0 * h) * h1, 0, 1);
    const ty = clamp((y - h2 - y0 * h) * h1, 0, 1);
    const sx = 1.0 - tx;
    const sy = 1.0 - ty;

    const rest = this.particleRestDensity > 0 ? this.particleRestDensity : 1.0;
    const d00 = this.particleDensity[x0 * n + y0];
    const d10 = this.particleDensity[(x0 + 1) * n + y0];
    const d01 = this.particleDensity[x0 * n + y0 + 1];
    const d11 = this.particleDensity[(x0 + 1) * n + y0 + 1];
    const d = (sx * sy * d00 + tx * sy * d10 + sx * ty * d01 + tx * ty * d11) / rest;

    const ix = clamp(Math.floor(x * h1), 0, this.fNumX - 1);
    const iy = clamp(Math.floor(y * h1), 0, this.fNumY - 1);
    const vx = this.u[ix * n + iy];
    const vy = this.v[ix * n + iy];
    this.sampledDensity.density = d;
    this.sampledDensity.speed = Math.hypot(vx, vy);
    return this.sampledDensity;
  }
}

export interface LiquidSeaOptions {
  host: HTMLElement;
  seaCanvas: HTMLCanvasElement;
  sprayCanvas: HTMLCanvasElement;
  shipEl: HTMLElement;
  interactive: boolean;
  onInteract?: () => void;
}

export function initLiquidSea({
  host,
  seaCanvas,
  sprayCanvas,
  shipEl,
  interactive,
  onInteract,
}: LiquidSeaOptions): () => void {
  const seaCtx = seaCanvas.getContext("2d");
  const sprayCtx = sprayCanvas.getContext("2d");
  if (!seaCtx || !sprayCtx) return () => {};
  host.dataset.seaState = interactive ? "animated" : "static";
  host.dataset.seaRunning = "false";

  let W = 0;
  let H = 0;
  let cell = 12;
  let cols = 0;
  let rows = 0;
  let dpr = 1;
  let fluid!: FlipFluid;
  let surfY: Float32Array = new Float32Array(0);
  let surfSmooth: Float32Array = new Float32Array(0);
  let surfaceTemp = new Float32Array(0);
  let glyphs = new Uint8Array(0);
  let tones = new Uint8Array(0);
  let alphas = new Float32Array(0);
  let cellParticles: Uint8Array = new Uint8Array(0);
  let palette = readPalette(host);

  const BASE_SAIL_VX = 52;

  // Ship state (CSS px relative to host top-left)
  let shipX = 0;
  let shipY = 0;
  let shipVx = BASE_SAIL_VX;
  let shipAngle = 0;
  let heaveVel = 0;
  let pitchVel = 0;
  let shipW = 180;
  let shipH = 152;
  let simTime = 0;

  // Pointer state in simulation coordinates
  const ptr = { x: -1, y: -1, px: -1, py: -1, vx: 0, vy: 0, inside: false, down: false, lastMoveMs: 0 };

  const measureShip = () => {
    const r = shipEl.getBoundingClientRect();
    shipW = r.width || 180;
    shipH = r.height || (shipW * 220) / 260;
  };

  const build = (preserveShipX: boolean) => {
    const oldWidth = W;
    const box = host.getBoundingClientRect();
    W = Math.max(300, Math.round(box.width));
    H = Math.max(180, Math.round(box.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cell = W < 640 ? 10 : 12;
    cols = Math.ceil(W / cell);
    rows = Math.ceil(H / cell);

    for (const c of [seaCanvas, sprayCanvas]) {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
    }
    seaCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sprayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    measureShip();
    const prevRatio = preserveShipX && oldWidth > 0 ? shipX / oldWidth : 0.28;
    shipX = clamp(prevRatio * W, -shipW * 0.44, W + shipW * 0.44);
    if (!preserveShipX) shipVx = BASE_SAIL_VX;

    fluid = new FlipFluid(W / H, 0.4);
    surfY = new Float32Array(fluid.fNumX);
    surfSmooth = new Float32Array(fluid.fNumX);
    surfaceTemp = new Float32Array(fluid.fNumX);
    glyphs = new Uint8Array(cols * rows);
    tones = new Uint8Array(cols * rows);
    alphas = new Float32Array(cols * rows);
    cellParticles = new Uint8Array(cols * rows);

    // Deterministic warm-up so the wave already has natural shape on frame 1
    simTime = 0;
    for (let k = 0; k < 4; k++) {
      simTime += 1 / 60;
      fluid.step(1 / 60, simTime, -1, -1, 0, 0, (shipX / W) * fluid.simW);
    }
    computeSurface(true);
    snapShipToSurface();
  };

  const computeSurface = (snap: boolean) => {
    const nx = fluid.fNumX;
    const ny = fluid.fNumY;
    const rest = fluid.particleRestDensity > 0 ? fluid.particleRestDensity : 1.0;
    const thresh = 0.24 * rest;
    const fallbackY = H * 0.56;

    for (let i = 0; i < nx; i++) {
      let foundY = fallbackY;
      for (let j = ny - 2; j >= 1; j--) {
        const dHere = fluid.particleDensity[i * ny + j];
        if (dHere >= thresh) {
          const dAbove = fluid.particleDensity[i * ny + j + 1];
          const frac = clamp((thresh - dAbove) / Math.max(1e-4, dHere - dAbove), 0, 1);
          const simY = (j + 1 - frac) * fluid.h;
          foundY = (1.0 - simY / fluid.simH) * H;
          break;
        }
      }
      surfY[i] = foundY;
    }

    // 2-pass 5-tap horizontal smoothing so the hull rides clean ocean swells instead of single-particle bumps
    const tmp = surfaceTemp;
    for (let pass = 0; pass < 2; pass++) {
      const src = pass === 0 ? surfY : tmp;
      const dst = pass === 0 ? tmp : surfY;
      for (let i = 0; i < nx; i++) {
        let sum = 0;
        let wsum = 0;
        for (let k = -2; k <= 2; k++) {
          const idx = clamp(i + k, 0, nx - 1);
          const w = 3 - Math.abs(k);
          sum += src[idx] * w;
          wsum += w;
        }
        dst[i] = sum / wsum;
      }
    }

    if (snap) {
      surfSmooth.set(surfY);
    } else {
      for (let i = 0; i < nx; i++) {
        surfSmooth[i] += (surfY[i] - surfSmooth[i]) * 0.45;
      }
    }
  };

  const sampleSurfaceAtPx = (px: number) => {
    const fx = clamp((px / W) * (fluid.fNumX - 1), 0, fluid.fNumX - 1);
    const i0 = Math.floor(fx);
    const i1 = Math.min(i0 + 1, fluid.fNumX - 1);
    const t = fx - i0;
    return surfSmooth[i0] * (1 - t) + surfSmooth[i1] * t;
  };

  const snapShipToSurface = () => {
    const span = shipW * 0.56;
    const yStern = sampleSurfaceAtPx(shipX - span * 0.5);
    const yMid = sampleSurfaceAtPx(shipX);
    const yBow = sampleSurfaceAtPx(shipX + span * 0.5);
    shipY = Math.max(shipH * 0.84, 0.28 * yStern + 0.44 * yMid + 0.28 * yBow);
    shipAngle = clamp(Math.atan2(yBow - yStern, span), -0.34, 0.34);
    heaveVel = 0;
    pitchVel = 0;
    writeShipTransform();
  };

  const updateShip = (dt: number) => {
    const hullSpan = shipW * 0.56;
    const shipSimX = clamp((shipX / W) * fluid.simW, 0, fluid.simW);
    const shipSimY = (1.0 - shipY / H) * fluid.simH;
    const hullSimSpan = (hullSpan / W) * fluid.simW;

    // Sample real surface wave forces pushing on the hull (surface current + wave slope + splash lift)
    const { avgU, avgV, count } = fluid.sampleHullForces(shipSimX, shipSimY, hullSimSpan);
    const effectiveU = Math.abs(avgU) > 0.14 ? avgU : 0;
    const waveCurrentVx = effectiveU * (W / fluid.simW) * 1.45;
    // Surfing acceleration from wave slope: downward slope ahead pushes forward; wave wall ahead pushes back
    const slopeAccel = Math.sin(shipAngle) * 340;

    if (count > 0) {
      shipVx += (BASE_SAIL_VX + waveCurrentVx - shipVx) * Math.min(1, 6.5 * dt);
    } else {
      shipVx += (BASE_SAIL_VX - shipVx) * Math.min(1, 3.0 * dt);
    }
    shipVx = clamp(shipVx + slopeAccel * dt, -520, 580);

    shipX += shipVx * dt;

    // Immediate single-ship wrap: the moment the stern exits right (or bow exits left), immediately enter from the opposite side
    const edgePad = shipW * 0.46;
    let wrapped = false;
    if (shipX > W + edgePad) {
      shipX = -shipW * 0.44;
      shipVx = Math.max(shipVx, BASE_SAIL_VX);
      wrapped = true;
    } else if (shipX < -edgePad) {
      shipX = W + shipW * 0.44;
      shipVx = Math.min(shipVx, -36);
      wrapped = true;
    }

    const yStern = sampleSurfaceAtPx(shipX - hullSpan * 0.5);
    const yMid = sampleSurfaceAtPx(shipX);
    const yBow = sampleSurfaceAtPx(shipX + hullSpan * 0.5);

    const targetY = Math.max(shipH * 0.84, 0.28 * yStern + 0.44 * yMid + 0.28 * yBow);
    const targetAngle = clamp(Math.atan2(yBow - yStern, hullSpan), -0.42, 0.42);

    if (wrapped) {
      shipY = targetY;
      shipAngle = targetAngle;
      heaveVel = 0;
      pitchVel = 0;
    } else {
      // Damped spring buoyancy + upward impulse from cursor splashes right under the keel
      heaveVel += (targetY - shipY) * 52 * dt;
      if (avgV > 0.35) {
        heaveVel -= (avgV - 0.35) * (H / fluid.simH) * 2.0 * dt;
      }
      heaveVel *= Math.exp(-7.0 * dt);
      shipY = Math.max(shipH * 0.84, shipY + heaveVel * dt);

      pitchVel += (targetAngle - shipAngle) * 46 * dt;
      pitchVel *= Math.exp(-6.2 * dt);
      shipAngle += pitchVel * dt;
    }

    writeShipTransform();
  };

  const writeShipTransform = () => {
    // Place the hull's waterline (81.5% down the SVG viewBox) right at the sampled wave surface
    const x = shipX - shipW * 0.5;
    const y = Math.max(shipH * 0.84, shipY) - shipH * 0.815;
    shipEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${shipAngle.toFixed(4)}rad)`;
  };

  const drawAscii = () => {
    seaCtx.clearRect(0, 0, W, H);
    sprayCtx.clearRect(0, 0, W, H);

    const font = `600 ${Math.round(cell * 0.94)}px "JetBrains Mono", ui-monospace, monospace`;
    seaCtx.font = font;
    seaCtx.textAlign = "center";
    seaCtx.textBaseline = "middle";

    sprayCtx.font = font;
    sprayCtx.textAlign = "center";
    sprayCtx.textBaseline = "middle";

    const maxIdx = CHARS.length - 1;
    const sprayHalf = shipW * 0.62;
    const sprayLeft = shipX - sprayHalf;
    const sprayRight = shipX + sprayHalf;

    // Mark ASCII cells occupied by live fluid particles so airborne cursor splashes render crisp spray
    cellParticles.fill(0);
    for (let i = 0; i < fluid.numParticles; i++) {
      const px = (fluid.particlePos[2 * i] / fluid.simW) * W;
      const py = (1.0 - fluid.particlePos[2 * i + 1] / fluid.simH) * H;
      const col = Math.floor(px / cell);
      const row = Math.floor(py / cell);
      if (col >= 0 && col < cols && row >= 0 && row < rows) {
        const idx = row * cols + col;
        if (cellParticles[idx] < 255) cellParticles[idx]++;
      }
    }

    // Reuse typed buffers instead of allocating thousands of glyph objects every frame.
    tones.fill(0);

    for (let row = 0; row < rows; row++) {
      const py = (row + 0.5) * cell;
      const ny = 1.0 - py / H;
      for (let col = 0; col < cols; col++) {
        const px = (col + 0.5) * cell;
        const nx = px / W;
        const pCount = cellParticles[row * cols + col];
        const { density, speed } = fluid.sampleDensity(nx, ny);
        if (pCount === 0 && density < 0.08 && speed < 0.35) continue;

        const waveY = sampleSurfaceAtPx(px);
        const depthPx = py - waveY;
        const surfaceDist = Math.abs(depthPx);

        // Visual intensity blends fluid density, live spray droplets, surface crest foam, and local velocity
        const crestBoost = surfaceDist < cell * 1.5 ? (1 - surfaceDist / (cell * 1.5)) * 0.45 : 0;
        const sprayBoost = pCount > 0 ? Math.min(0.42, pCount * 0.16) : 0;
        const velBoost = clamp(speed * 0.16, 0, 0.42);
        const intensity = clamp(Math.max(density * 0.68, sprayBoost) + crestBoost + velBoost, 0, 1);

        const idx = clamp(Math.round(intensity * maxIdx), 1, maxIdx);
        const ch = CHARS[idx];
        const alpha = clamp(0.32 + intensity * 0.68, 0.28, 0.98);

        const slot = row * cols + col;
        glyphs[slot] = idx;
        alphas[slot] = alpha;
        if (depthPx < cell * 1.5 || velBoost > 0.2 || (pCount > 0 && density < 0.35)) {
          tones[slot] = 3;
          // Foreground spray lip: only a thin crest band around the ship's waterline
          if (px >= sprayLeft && px <= sprayRight && depthPx >= -cell * 0.5 && depthPx <= cell * 1.35) {
            sprayCtx.fillStyle = palette.foam;
            sprayCtx.globalAlpha = clamp(alpha * 0.92, 0.35, 0.96);
            sprayCtx.fillText(ch, px, py);
          }
        } else if (depthPx < H * 0.24) {
          tones[slot] = 2;
        } else {
          tones[slot] = 1;
          alphas[slot] = clamp(alpha * 0.92, 0.25, 0.88);
        }
      }
    }

    const colors = [palette.deep, palette.mid, palette.foam];
    for (let tone = 1; tone <= 3; tone++) {
      seaCtx.fillStyle = colors[tone - 1];
      for (let slot = 0; slot < tones.length; slot++) {
        if (tones[slot] !== tone) continue;
        seaCtx.globalAlpha = alphas[slot];
        seaCtx.fillText(CHARS[glyphs[slot]], ((slot % cols) + 0.5) * cell, (Math.floor(slot / cols) + 0.5) * cell);
      }
    }
    seaCtx.globalAlpha = 1;
    sprayCtx.globalAlpha = 1;

    // Soft abyssal fade at the very bottom into --footer-bg-deep so the copyright bar anchors cleanly
    const fadeH = Math.round(H * 0.28);
    const grad = seaCtx.createLinearGradient(0, H - fadeH, 0, H);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(1, palette.bgDeep);
    seaCtx.fillStyle = grad;
    seaCtx.fillRect(0, H - fadeH, W, fadeH);
  };

  build(false);
  drawAscii();

  if (!interactive) {
    // Static mode (prefers-reduced-motion or motion-off): keep the initial wave + ship pose frozen.
    const mo = new MutationObserver(() => {
      palette = readPalette(host);
      drawAscii();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const ro = new ResizeObserver(() => {
      const nextW = Math.round(host.getBoundingClientRect().width);
      if (Math.abs(nextW - W) < 2) return;
      build(true);
      drawAscii();
    });
    ro.observe(host);
    return () => {
      mo.disconnect();
      ro.disconnect();
      host.dataset.seaState = "fallback";
    };
  }

  let raf = 0;
  let lastNow = 0;
  let visible = false;

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now - lastNow < 1000 / 30 - 1) return; // cap decorative physics at 30 fps
    const dt = clamp((now - lastNow) / 1000, 1 / 120, 1 / 30);
    lastNow = now;
    simTime += dt;

    let mx = -1;
    let my = -1;
    if (ptr.inside) {
      mx = ptr.x;
      my = ptr.y;
    }

    fluid.step(dt, simTime, mx, my, ptr.vx, ptr.vy, clamp((shipX / W) * fluid.simW, 0, fluid.simW));
    ptr.vx *= 0.72;
    ptr.vy *= 0.72;

    computeSurface(false);
    updateShip(dt);
    drawAscii();
  };

  const start = () => {
    if (raf || !visible || document.hidden) return;
    host.dataset.seaRunning = "true";
    lastNow = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    host.dataset.seaRunning = "false";
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) start();
    else stop();
  });
  io.observe(host);

  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVis);

  const mo = new MutationObserver(() => {
    palette = readPalette(host);
    if (!raf) drawAscii();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  let rt = 0;
  const ro = new ResizeObserver(() => {
    const nextW = Math.round(host.getBoundingClientRect().width);
    if (Math.abs(nextW - W) < 2) return;
    clearTimeout(rt);
    rt = window.setTimeout(() => {
      build(true);
      drawAscii();
    }, 120);
  });
  ro.observe(host);

  let interacted = false;
  const markInteracted = () => {
    if (interacted) return;
    interacted = true;
    onInteract?.();
  };

  const toSim = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    const nx = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
    const ny = clamp(1 - (e.clientY - r.top) / Math.max(1, r.height), 0, 1);
    return { nx, ny, sx: nx * fluid.simW, sy: ny * fluid.simH };
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch" && !ptr.down) return;
    const { sx, sy } = toSim(e);
    const now = performance.now();
    const dtMove = clamp((now - ptr.lastMoveMs) / 1000, 1 / 120, 0.05);
    ptr.lastMoveMs = now;

    if (ptr.px >= 0 && ptr.inside) {
      const targetVx = clamp((sx - ptr.px) / dtMove, -8, 8);
      const targetVy = clamp((sy - ptr.py) / dtMove, -8, 8);
      ptr.vx = ptr.vx * 0.3 + targetVx * 0.7;
      ptr.vy = ptr.vy * 0.3 + targetVy * 0.7;
    }
    ptr.px = sx;
    ptr.py = sy;
    ptr.x = sx;
    ptr.y = sy;
    ptr.inside = true;
    markInteracted();
  };

  const onLeave = () => {
    ptr.inside = false;
    ptr.down = false;
    ptr.vx = 0;
    ptr.vy = 0;
  };

  const onDown = (e: PointerEvent) => {
    const { sx, sy } = toSim(e);
    ptr.down = true;
    ptr.inside = true;
    ptr.x = sx;
    ptr.y = sy;
    ptr.px = sx;
    ptr.py = sy;
    ptr.lastMoveMs = performance.now();
    markInteracted();
  };

  const onMouseDown = (e: MouseEvent) => {
    if (e.detail > 1) e.preventDefault();
  };

  const onDblClick = (e: MouseEvent) => {
    window.getSelection()?.removeAllRanges();
    const r = host.getBoundingClientRect();
    const nx = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
    const ny = clamp(1 - (e.clientY - r.top) / Math.max(1, r.height), 0, 1);
    fluid.makeWave(nx, ny);
    markInteracted();
  };

  const onUp = (event: PointerEvent) => {
    ptr.down = false;
    // Touch has no hover: release its influence so a scroll/tap cannot keep paddling forever.
    if (event.pointerType === "touch") onLeave();
  };

  host.addEventListener("pointermove", onMove, { passive: true });
  host.addEventListener("pointerleave", onLeave);
  host.addEventListener("pointerdown", onDown, { passive: true });
  host.addEventListener("mousedown", onMouseDown);
  host.addEventListener("dblclick", onDblClick);
  window.addEventListener("pointerup", onUp, { passive: true });
  window.addEventListener("pointercancel", onUp, { passive: true });

  return () => {
    stop();
    host.dataset.seaState = "fallback";
    clearTimeout(rt);
    io.disconnect();
    mo.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
    host.removeEventListener("pointerdown", onDown);
    host.removeEventListener("mousedown", onMouseDown);
    host.removeEventListener("dblclick", onDblClick);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
  };
}
