import type { ReactNode } from "react";
import { wrap } from "@/lib/layout";
import SandField from "./SandField";
import SectionTransition from "./SectionTransition";

const DECK_SEEDS = [
  [0.22, 0.7, 0.9, 0.003, -0.003],
  [0.8, 0.3, 0.8, -0.004, 0.002],
  [0.5, 0.12, 0.6, 0, 0.003],
  [0.48, 0.65, 0.75, -0.002, -0.002],
];

interface Props {
  id: string;
  title: string;
  eyebrow: string;
  children: ReactNode;
  /** Defer offscreen layout; disable for a section with viewport-fixed children. */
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
    data-chapter={id}
    className={`chapter-section relative scroll-mt-10 py-14 md:py-[72px] lg:py-24${deck ? " deck wave-edge select-none" : cv ? " cv" : ""}`}
  >
    {deck && (
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <SandField seeds={DECK_SEEDS} ambient={1.35} />
      </div>
    )}
    <div className={`${deck ? `${wrap} cv relative` : wrap}`}>
      <SectionTransition id={id} />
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
