// Original hand-drawn SVG parts shared by the hero, status bar, footer sea, request flow and 404 (no official artwork).
export const wavePath = (y: number, amp: number, h = 140) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < 1200; x += 100) d += ` q25 ${-amp} 50 0 t50 0`;
  return `${d} V${h} H0 Z`;
};

/** A tiny ship centred on (0,0), about 24 units square. Draw it inside any <svg> or <g>. */
export const ShipG = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <line x1="0" y1="-11" x2="0" y2="5" stroke="hsl(var(--foreground))" strokeWidth="1.6" />
    <path d="M1 -11 h7 l-2 2 l2 2 h-7 Z" fill="hsl(var(--signal))" />
    <path d="M-8 -8 Q0 -10 8 -8 Q9 -3 8 2 Q0 0 -8 2 Q-9 -3 -8 -8 Z" fill="#f4e7c4" stroke="hsl(var(--foreground))" strokeWidth="1.2" />
    <path d="M-5 -2.5 Q0 -4 5 -2.5" fill="none" stroke="#C8372D" strokeWidth="1.6" />
    <path d="M-11 5 H11 L8 10 Q0 12 -8 10 Z" fill="#8B5A2B" stroke="hsl(var(--foreground))" strokeWidth="1.2" />
  </g>
);

/** Two looping wave bands (CSS-animated by .gl-wave-*; static under reduced motion). Fills the parent's width. */
export const Waves = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 1000 60" preserveAspectRatio="none" className={`pointer-events-none block w-full ${className}`} aria-hidden focusable="false">
    <g className="gl-wave-back">
      <path d={wavePath(26, 6, 60)} fill="hsl(var(--sea) / 0.22)" />
    </g>
    <g className="gl-wave-front">
      <path d={wavePath(38, 8, 60)} fill="hsl(var(--sea) / 0.4)" />
    </g>
  </svg>
);
