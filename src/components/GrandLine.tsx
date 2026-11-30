// Original hand-drawn SVG (no official One Piece artwork): a small ship with a straw-hat sail emblem on looping waves.
// Animated purely with CSS (.gl-* in index.css); static under reduced motion / motion-off.
const wave = (y: number, amp: number) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < 1200; x += 100) d += ` q25 ${-amp} 50 0 t50 0`;
  return `${d} V140 H0 Z`;
};

const GrandLine = () => (
  <svg viewBox="0 0 1000 140" preserveAspectRatio="xMidYMax slice" className="gl block h-32 w-full md:h-40" aria-hidden focusable="false">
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
      <path d={wave(104, 6)} fill="hsl(var(--primary) / 0.25)" />
    </g>
    {/* ship */}
    <g transform="translate(200 0)">
      <g className="gl-ship">
      {/* mast + flag */}
      <line x1="300" y1="30" x2="300" y2="96" stroke="hsl(var(--foreground))" strokeWidth="3" strokeLinecap="round" />
      <path className="gl-flag" d="M301 30 h22 l-5 6 l5 6 h-22 Z" fill="hsl(var(--foreground))" />
      {/* sail with a straw-hat emblem */}
      <path d="M262 44 Q300 38 338 44 Q342 66 338 88 Q300 82 262 88 Q258 66 262 44 Z" fill="hsl(var(--card))" stroke="hsl(var(--foreground))" strokeWidth="2" />
      <ellipse cx="300" cy="72" rx="22" ry="5" fill="#E9B949" stroke="#8A6A1F" strokeWidth="1.2" />
      <path d="M286 72 Q287 56 300 56 Q313 56 314 72 Z" fill="#E9B949" stroke="#8A6A1F" strokeWidth="1.2" />
      <path d="M286.5 68 Q300 65 313.5 68 L313.8 71.5 Q300 69 286.2 71.5 Z" fill="#C8372D" />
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
      <path d={wave(116, 8)} fill="hsl(var(--primary) / 0.55)" />
    </g>
  </svg>
);

export default GrandLine;
