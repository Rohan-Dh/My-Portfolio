import type { ReactNode } from "react";
import { wrap } from "@/lib/layout";

const Section = ({ id, n, title, children }: { id: string; n: string; title: string; children: ReactNode }) => (
  <section id={id} aria-labelledby={`${id}-h`} className="relative scroll-mt-10 py-14 md:py-[72px] lg:py-24">
    <div className={wrap}>
      <div data-reveal="wipe" className="wipe mb-8" aria-hidden />
      <p className="mono-label mb-3" aria-hidden>
        <span className="text-primary-strong">{n}</span> / {id}
      </p>
      <h2
        id={`${id}-h`}
        data-reveal="mask"
        className="mb-10 text-[clamp(2rem,4vw+0.5rem,4rem)] font-semibold leading-[1.02] tracking-[-0.03em] md:mb-14"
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
