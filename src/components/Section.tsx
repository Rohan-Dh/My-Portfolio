import type { ReactNode } from "react";
import { wrap } from "@/lib/layout";

interface Props {
  id: string;
  title: string;
  eyebrow: string;
  children: ReactNode;
  /** Skip layout/paint of the section while off-screen (content-visibility). Off for a section that owns a fixed-position child or overflows its box. */
  cv?: boolean;
  /** Always-dark harbour band with a wave edge. The `dark` class re-scopes the colour tokens inside the band in both themes. */
  deck?: boolean;
}

const Section = ({ id, title, eyebrow, children, cv = true, deck = false }: Props) => (
  <section
    id={id}
    aria-labelledby={`${id}-h`}
    className={`relative scroll-mt-10 py-14 md:py-[72px] lg:py-24${deck ? " dark deck wave-edge" : cv ? " cv" : ""}`}
  >
    <div className={deck ? `${wrap} cv` : wrap}>
      <div data-reveal="wipe" className="wipe mb-8" aria-hidden />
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
  </section>
);

export default Section;
