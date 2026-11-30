import { useRef, type ReactNode } from "react";
import { aboutIntro, profile, projects } from "@/data/profile";
import { useMotionEffect } from "@/hooks/use-gsap-motion";
import { neofetchHead, neofetchLogo, neofetchRows } from "@/lib/neofetch";
import Odometer from "./Odometer";
import Section from "./Section";

const swatches = ["bg-destructive", "bg-signal", "bg-primary", "bg-tty-accent", "bg-primary-strong", "bg-foreground", "bg-muted-foreground", "bg-border"];

// A brass weight: the value sits above its label, as before. Graduated widths on wide screens read as a stack of weights.
const Stat = ({ value, suffix, label, className = "" }: { value: ReactNode; suffix?: string; label: string; className?: string }) => (
  <div className={`weight ${className}`}>
    <dt className="mono-label text-[11px] tracking-[0.06em]">{label}</dt>
    <dd className="font-mono text-2xl font-medium leading-none tracking-tight">
      {value}
      {suffix && <span className="text-base">{suffix}</span>}
    </dd>
  </div>
);

const AboutNeofetch = () => {
  const card = useRef<HTMLDivElement>(null);

  // Lines type in (opacity only, 25ms each) when the block scrolls into view. The prerender is the final text.
  useMotionEffect(
    ({ gsap, ScrollTrigger }) => {
      const lines = card.current?.querySelectorAll("[data-line]");
      if (!lines?.length) return;
      gsap.set(lines, { opacity: 0 });
      ScrollTrigger.create({
        trigger: card.current,
        start: "top 85%",
        once: true,
        onEnter: () => gsap.to(lines, { opacity: 1, duration: 0.01, stagger: 0.025 }),
      });
    },
    [],
  );

  return (
    <Section id="about" title="About" eyebrow="Ship's manifest">
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div data-reveal className="max-w-[62ch] space-y-4 text-xl leading-relaxed">
            <p>{aboutIntro}</p>
            <p className="text-muted-foreground">{profile.about}</p>
          </div>
          <div data-reveal className="mt-8">
            <div ref={card} className="window tty-win tty tile">
              <div className="window-bar">
                <i aria-hidden />
                <i aria-hidden />
                <i aria-hidden />
                <span className="ml-2">ship's manifest · neofetch</span>
              </div>
              <figure aria-label="System summary" className="flex flex-col p-5 font-mono text-[13px] leading-[1.7] md:text-sm">
                <div className="flex gap-6">
                  <pre aria-hidden className="hidden shrink-0 self-center text-[14px] leading-none text-tty-accent md:block">
                    {neofetchLogo.join("\n")}
                  </pre>
                  <div className="min-w-0 flex-1">
                    {neofetchHead.map((l) => (
                      <div key={l} data-line className="text-tty-accent">
                        {l}
                      </div>
                    ))}
                    {neofetchRows.map(([k, v]) => (
                      <div key={k} data-line className="grid grid-cols-[7ch_1fr] gap-x-2">
                        <span className="text-tty-accent">{k}</span>
                        <span className="min-w-0 break-words text-tty-fg">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div aria-hidden className="flex gap-1.5 pt-5 md:pl-[calc(16ch+1.5rem)]">
                  {swatches.map((c) => (
                    <span key={c} className={`h-3 w-5 rounded-sm ${c}`} />
                  ))}
                </div>
              </figure>
            </div>
          </div>
        </div>
        <dl data-reveal className="grid grid-cols-2 gap-x-4 gap-y-6 lg:col-span-4 lg:col-start-9 lg:grid-cols-1 lg:gap-y-7 lg:pt-3">
          <Stat value={<Odometer value={String(projects.length)} />} label="Featured projects" />
          <Stat value={<Odometer value="69" />} suffix=" / 242" label="EMIS commits" className="lg:w-[88%]" />
          <Stat value="Feb 2026" label="Joined Nest Nepal" className="col-span-2 lg:col-span-1 lg:w-[76%]" />
        </dl>
      </div>
    </Section>
  );
};

export default AboutNeofetch;
