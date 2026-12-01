/**
 * Original sky above the footer sea (procedural SVG, no artwork or images, no figures). Night (dark theme): the
 * moon and stars below; day (light theme): a sun instead, sunlit clouds, no stars.
 * - a full moon shaded as a lit sphere, its dark "maria" and fine crater grain made from fractal noise, with limb
 *   darkening and a soft halo;
 * - a few volumetric clouds: soft layered ellipses torn into billows by turbulence, moonlit crowns over shadowed bases;
 * - a few twinkling stars.
 * Sits behind the sea and the ship. Clouds drift and stars twinkle only with motion on (see .moon-* in index.css).
 */
const STARS = [
  [6, 14, 1.1], [15, 38, 0.8], [24, 8, 1], [33, 26, 0.7], [42, 12, 1.2], [51, 34, 0.8],
  [86, 12, 1], [93, 30, 0.8], [97, 8, 1.2], [58, 6, 0.7], [11, 54, 0.7], [47, 50, 0.6],
] as const;

// Clouds: position and size in % of the sky box. Each is three soft layers (shadowed base, silver body, moonlit
// crown) torn into billows by its own turbulence filter, so it reads as a volumetric cumulus, not a flat strip.
const CLOUDS = [
  { left: 72, top: 50, w: 28, h: 46 },
  { left: 88, top: 62, w: 22, h: 34 },
  { left: 56, top: 70, w: 18, h: 26 },
] as const;

const MoonSky = () => (
  <div aria-hidden className="moon-sky pointer-events-none absolute inset-0">
    {STARS.map(([x, y, r], i) => (
      <span key={i} className="moon-star" style={{ left: `${x}%`, top: `${y}%`, width: r * 2.6, height: r * 2.6, animationDelay: `${(i * 0.7) % 4}s` }} />
    ))}

    <div className="moon-halo" />
    {/* By day (light theme) the sun takes the moon's place: warm disc, soft rays (see .sun in index.css) */}
    <svg viewBox="0 0 400 400" className="sun" overflow="visible">
      <defs>
        {/* Bloom: a smooth, wide glow, white at the core fading to warm haze (real daylight has no hard spikes) */}
        <radialGradient id="sn-bloom" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="9%" stopColor="#fffbe8" stopOpacity="0.95" />
          <stop offset="18%" stopColor="#fff3cc" stopOpacity="0.6" />
          <stop offset="32%" stopColor="#ffe7ad" stopOpacity="0.24" />
          <stop offset="55%" stopColor="#ffdca0" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#ffdca0" stopOpacity="0" />
        </radialGradient>
        {/* Disc: blown-out white, barely warm at the rim (limb darkening) */}
        <radialGradient id="sn-face" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#fffdf0" />
          <stop offset="92%" stopColor="#ffeeb8" />
          <stop offset="100%" stopColor="#ffd77d" />
        </radialGradient>
        <filter id="sn-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="3" seed="21" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 0.85  0 0 0 0 0.55  0 0 0 -1.4 0.95" />
        </filter>
        <clipPath id="sn-clip">
          <circle cx="200" cy="200" r="26" />
        </clipPath>
      </defs>


      <circle cx="200" cy="200" r="200" fill="url(#sn-bloom)" />


      <circle cx="200" cy="200" r="26" fill="url(#sn-face)" />
      <rect x="174" y="174" width="52" height="52" filter="url(#sn-grain)" clipPath="url(#sn-clip)" opacity="0.1" />

    </svg>
    <svg viewBox="0 0 200 200" className="moon">
      <defs>
        {/* Lit sphere: bright slightly up-left of centre, falling off to the limb */}
        <radialGradient id="mn-face" cx="46%" cy="44%" r="58%">
          <stop offset="0%" stopColor="#fbfcff" />
          <stop offset="62%" stopColor="#e4e9f4" />
          <stop offset="100%" stopColor="#b9c3db" />
        </radialGradient>
        <radialGradient id="mn-limb" cx="50%" cy="50%" r="50%">
          <stop offset="72%" stopColor="#5a6c96" stopOpacity="0" />
          <stop offset="100%" stopColor="#5a6c96" stopOpacity="0.45" />
        </radialGradient>
        {/* Maria: large, soft, low-frequency dark patches */}
        <filter id="mn-maria" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="3" seed="11" />
          <feColorMatrix values="0 0 0 0 0.36  0 0 0 0 0.42  0 0 0 0 0.56  0 0 0 -2.6 1.55" />
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        {/* Crater grain: fine, faint speckle */}
        <filter id="mn-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.16" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.35  0 0 0 0 0.48  0 0 0 -1.8 1.1" />
        </filter>
        <clipPath id="mn-clip">
          <circle cx="100" cy="100" r="100" />
        </clipPath>
      </defs>
      <circle cx="100" cy="100" r="100" fill="url(#mn-face)" />
      <g clipPath="url(#mn-clip)">
        <rect width="200" height="200" filter="url(#mn-maria)" opacity="0.55" />
        <rect width="200" height="200" filter="url(#mn-grain)" opacity="0.22" />
        <circle cx="100" cy="100" r="100" fill="url(#mn-limb)" />
      </g>
    </svg>

    {/* Turbulence filters that tear each cloud layer into billows (larger tear for the base, finer for the crown) */}
    <svg width="0" height="0" className="absolute">
      <filter id="cl-base" x="-40%" y="-60%" width="180%" height="220%">
        <feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="5" seed="3" />
        <feDisplacementMap in="SourceGraphic" scale="70" />
      </filter>
      <filter id="cl-body" x="-40%" y="-60%" width="180%" height="220%">
        <feTurbulence type="fractalNoise" baseFrequency="0.017" numOctaves="5" seed="9" />
        <feDisplacementMap in="SourceGraphic" scale="52" />
      </filter>
      <filter id="cl-crown" x="-40%" y="-60%" width="180%" height="220%">
        <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="4" seed="5" />
        <feDisplacementMap in="SourceGraphic" scale="34" />
      </filter>
    </svg>
    {CLOUDS.map((c, i) => (
      <div key={i} className="cloud" style={{ left: `${c.left}%`, top: `${c.top}%`, width: `${c.w}%`, height: `${c.h}%`, animationDelay: `${-i * 9}s` }}>
        <i className="cl-base" />
        <i className="cl-body" />
        <i className="cl-crown" />
      </div>
    ))}
  </div>
);

export default MoonSky;
