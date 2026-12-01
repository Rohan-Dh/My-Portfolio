import type { ReactNode } from "react";
import { wrap } from "@/lib/layout";
import SandField from "./SandField";

const DECK_SEEDS = [
  [0.22, 0.7, 0.9, 0.003, -0.003],
  [0.8, 0.3, 0.8, -0.004, 0.002],
  [0.5, 0.12, 0.6, 0, 0.003],
];

interface Props {
  id: string;
  title: string;
  eyebrow: string;
  children: ReactNode;
  /** Skip layout/paint of the section while off-screen (content-visibility). Off for a section that owns a fixed-position child or overflows its box. */
  cv?: boolean;
  /** Harbour band with a wave edge: deeper parchment by day, navy by night (follows the theme). */
  deck?: boolean;
  /** Right-hand column (lg+) that starts level with the heading instead of below it; stacks under the content on smaller screens. */
  aside?: ReactNode;
}

const Section = ({ id, title, eyebrow, children, cv = true, deck = false, aside }: Props) => (
  <section
    id={id}
    aria-labelledby={`${id}-h`}
    className={`relative scroll-mt-10 py-14 md:py-[72px] lg:py-24${deck ? " deck wave-edge select-none" : cv ? " cv" : ""}`}
  >
    {deck && (
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <SandField seeds={DECK_SEEDS} />
      </div>
    )}
    {/* sec-body: scroll-linked rise/fade between sections (CSS only, see .sec-body). No transform when the section owns a fixed child (cv off). */}
    <div className={`${deck ? `${wrap} cv relative` : wrap} sec-body${cv ? "" : " sec-fade"}`}>
      <div data-reveal="wipe" className="wipe mb-8" aria-hidden />
      <div className={aside ? "grid gap-10 lg:grid-cols-2" : undefined}>
        <div>
      <p className="eyebrow mb-3" aria-hidden>
        <svg viewBox="0 0 20 12" className="mr-2 inline-block h-3 w-5 align-[-1px] text-primary-strong" fill="currentColor" aria-hidden focusable="false">
          <path d="M1 11 Q6 1 11 7 Q14 3 19 11 Z" />
        </svg>
        {eyebrow}
      </p>
      <h2
        id={`${id}-h`}
        data-reveal="mask"
        className="mb-10 text-[clamp(2.25rem,4.5vw+0.5rem,4.5rem)] font-display font-normal leading-[1.02] tracking-[0.01em] md:mb-14"
      >
        <span className="h2-mask">
          <span className="h2-line">{title}</span>
        </span>
      </h2>
      {children}
        </div>
        {aside}
      </div>
    </div>
  </section>
);

export default Section;
