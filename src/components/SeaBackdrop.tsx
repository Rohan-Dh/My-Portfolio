import SandField from "./SandField";

const SEEDS = [
  [0.36, 0.6, 0.9, 0.004, -0.002],
  [0.66, 0.4, 0.7, -0.003, 0.003],
];

/** Hero sea: drifting sand the pointer stirs (capable desktops only) under a scrim that keeps the text legible. */
const SeaBackdrop = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
    <SandField seeds={SEEDS} />
    <div className="hero-scrim absolute inset-0" />
  </div>
);

export default SeaBackdrop;
