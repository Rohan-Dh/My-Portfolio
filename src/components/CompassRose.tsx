// Original compass rose (decorative, static): dashed bezel, eight-point star, red north needle.
const CompassRose = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 120 120" aria-hidden focusable="false" className={className} fill="none" stroke="currentColor" strokeWidth="1.2">
    <circle cx="60" cy="60" r="56" strokeDasharray="2 4" />
    <circle cx="60" cy="60" r="44" />
    <path d="M60 8 L67 53 L112 60 L67 67 L60 112 L53 67 L8 60 L53 53 Z" fill="currentColor" fillOpacity="0.14" />
    <path d="M60 24 L64 56 L96 60 L64 64 L60 96 L56 64 L24 60 L56 56 Z" />
    <path d="M60 8 L66 56 L60 60 L54 56 Z" fill="hsl(var(--signal))" stroke="none" />
    <circle cx="60" cy="60" r="3" fill="currentColor" stroke="none" />
  </svg>
);

export default CompassRose;
