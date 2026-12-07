import { wavePath as wave } from "@/lib/wave-path";

// Original hand-drawn SVG (no official One Piece artwork): a small ship with a compass-star sail emblem on looping waves.
// Animated purely with CSS (.gl-* in index.css); static under reduced motion / motion-off.
const GrandLine = () => (
  <svg viewBox="0 0 1000 140" preserveAspectRatio="xMidYMax slice" className="gl block aspect-[1000/140] max-h-56 min-h-32 w-full" /* keeps the drawing's proportions so sail and sun are never cropped */ aria-hidden focusable="false">
    {/* sun */}
    <circle cx="730" cy="38" r="20" className="gl-sun" fill="hsl(var(--signal) / 0.85)" />
    {/* gulls */}
    <g className="gl-gulls" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="1.6" strokeLinecap="round">
      <path d="M330 34 q5 -5 10 0 q5 -5 10 0" />
      <path d="M360 22 q4 -4 8 0 q4 -4 8 0" />
      <path d="M600 30 q4 -4 8 0 q4 -4 8 0" />
    </g>
    {/* back wave */}
    <g className="gl-wave-back">
      <path d={wave(104, 6)} fill="hsl(var(--sea) / 0.25)" />
    </g>
    {/* ship */}
    <g transform="translate(200 0)">
      <g className="gl-ship">
      {/* mast + flag */}
      <line x1="300" y1="30" x2="300" y2="96" stroke="hsl(var(--foreground))" strokeWidth="3" strokeLinecap="round" />
      <path className="gl-flag" d="M301 30 h22 l-5 6 l5 6 h-22 Z" fill="hsl(var(--foreground))" />
      {/* sail with the site's compass-star emblem */}
      <path d="M262 44 Q300 38 338 44 Q342 66 338 88 Q300 82 262 88 Q258 66 262 44 Z" fill="hsl(var(--card))" stroke="hsl(var(--foreground))" strokeWidth="2" />
      <circle cx="300" cy="65" r="12" fill="none" stroke="#8A6A1F" strokeWidth="1.4" />
      <path d="M300 52 L302.8 62.2 L313 65 L302.8 67.8 L300 78 L297.2 67.8 L287 65 L297.2 62.2 Z" fill="#E9B949" stroke="#8A6A1F" strokeWidth="1" strokeLinejoin="round" />
      <circle cx="300" cy="65" r="1.9" fill="#C8372D" />
      {/* hull */}
      <path d="M244 96 H356 L342 118 Q300 124 258 118 Z" fill="#8B5A2B" stroke="hsl(var(--foreground))" strokeWidth="2" strokeLinejoin="round" />
      <path d="M252 104 H348" stroke="#6B4320" strokeWidth="2" />
      <circle cx="275" cy="110" r="2.4" fill="hsl(var(--foreground))" />
      <circle cx="300" cy="111" r="2.4" fill="hsl(var(--foreground))" />
      <circle cx="325" cy="110" r="2.4" fill="hsl(var(--foreground))" />
      </g>
    </g>
    {/* front wave */}
    <g className="gl-wave-front">
      <path d={wave(116, 8)} fill="hsl(var(--sea) / 0.55)" />
    </g>
  </svg>
);

export default GrandLine;
