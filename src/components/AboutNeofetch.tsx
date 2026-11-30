import { useRef, type ReactNode } from "react";
import { aboutIntro, profile, projects } from "@/data/profile";
import { useMounted } from "@/hooks/use-mounted";
import { useMotionEffect } from "@/hooks/use-gsap-motion";
import { neofetchLines, neofetchLogo } from "@/lib/neofetch";
import Odometer from "./Odometer";
import Section from "./Section";

const swatches = ["bg-destructive", "bg-signal", "bg-primary", "bg-tty-accent", "bg-primary-strong", "bg-foreground", "bg-muted-foreground", "bg-border"];

// Months since Feb 2026, computed after mount so the prerender never depends on the date.
const monthsAtNest = () => {
  const d = new Date();
  return Math.max(0, (d.getFullYear() - 2026) * 12 + d.getMonth() - 1);
};

const Stat = ({ value, label }: { value: ReactNode; label: string }) => (
  <div className="flex flex-col-reverse justify-end">
    <dt className="mono-label mt-1">{label}</dt>
    <dd className="font-mono text-3xl font-medium tracking-tight text-foreground sm:text-4xl">{value}</dd>
  </div>
);

const AboutNeofetch = () => {
  const mounted = useMounted();
  const pre = useRef<HTMLPreElement>(null);

  // Lines type in (opacity only, 25ms each) when the block scrolls into view. The prerender is the final text.
  useMotionEffect(
    ({ gsap, ScrollTrigger }) => {
      const lines = pre.current?.querySelectorAll("[data-line]");
      if (!lines?.length) return;
      gsap.set(lines, { opacity: 0 });
      ScrollTrigger.create({
        trigger: pre.current,
        start: "top 85%",
        once: true,
        onEnter: () => gsap.to(lines, { opacity: 1, duration: 0.01, stagger: 0.025 }),
      });
    },
    [],
  );

  return (
    <Section id="about" n="01" title="About">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div data-reveal className="max-w-[62ch] space-y-4">
            <p className="text-xl leading-normal">{aboutIntro}</p>
            <p className="text-muted-foreground">{profile.about}</p>
          </div>
          <dl data-reveal className="mt-10 grid grid-cols-3 gap-4">
            <Stat value={<Odometer value={String(projects.length)} />} label="Featured projects" />
            <Stat value={<Odometer value="69" />} label="EMIS commits (of 242)" />
            <Stat value={mounted ? <Odometer value={`${monthsAtNest()} mo`} /> : "Feb 2026"} label="At Nest Nepal (since Feb 2026)" />
          </dl>
        </div>
        <div data-reveal className="lg:col-span-5">
          <div className="window tty-win tty">
            <div className="window-bar">
              <i aria-hidden />
              <i aria-hidden />
              <i aria-hidden />
              <span className="ml-2">rohan@arch ~ neofetch</span>
            </div>
            <figure aria-label="System summary" className="p-4">
              <pre ref={pre} tabIndex={0} className="flex gap-4 overflow-x-auto font-mono text-[13px] leading-[1.6]">
                <code aria-hidden className="hidden text-tty-accent md:block">
                  {neofetchLogo.join("\n")}
                </code>
                <code className="block whitespace-pre-wrap break-words md:whitespace-pre">
                  {neofetchLines.map((l, i) => (
                    <span key={l} data-line className={`block ${i < 2 ? "text-tty-accent" : "text-tty-fg"}`}>
                      {l}
                    </span>
                  ))}
                </code>
              </pre>
              <div aria-hidden className="mt-4 flex gap-1.5">
                {swatches.map((c) => (
                  <span key={c} className={`h-3 w-5 rounded-sm ${c}`} />
                ))}
              </div>
            </figure>
          </div>
        </div>
      </div>
    </Section>
  );
};

export default AboutNeofetch;
