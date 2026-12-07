import { useRef, type ReactNode } from "react";
import { CalendarDays, Compass, FolderGit2, GitCommitHorizontal, type LucideIcon } from "lucide-react";
import { aboutIntro, profile, projects } from "@/data/profile";
import { useMotionEffect } from "@/hooks/use-gsap-motion";
import { neofetchHead, neofetchLogo, neofetchRows } from "@/lib/neofetch";
import Odometer from "./Odometer";
import Section from "./Section";
import TermColors from "./TermColors";
import "./AboutNeofetch.css";


const Stat = ({ value, suffix, label, Icon }: { value: ReactNode; suffix?: string; label: string; Icon: LucideIcon }) => (
  <div className="about-fact">
    <dt><span className="about-fact-icon"><Icon aria-hidden /></span><span>{label}</span></dt>
    <dd>
      {value}
      {suffix && <span className="about-fact-suffix">{suffix}</span>}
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
          <div data-reveal="manifest" className="mt-8">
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
                {/* neofetch's colour strip, made useful: picks the colour of every terminal on the site */}
                <TermColors className="-ml-2.5 pt-3 md:pl-[calc(16ch+1.5rem)]" />
              </figure>
            </div>
          </div>
        </div>
        <aside data-reveal className="about-facts lg:col-span-4 lg:col-start-9 lg:self-end" aria-labelledby="about-facts-h">
          <div className="about-facts-heading"><Compass aria-hidden /><h3 id="about-facts-h">At a glance</h3><span aria-hidden>Profile</span></div>
          <dl>
            <Stat value={<Odometer value={String(projects.length)} />} label="Featured projects" Icon={FolderGit2} />
            <Stat value={<Odometer value={String(profile.emisCommits.own)} />} suffix={` / ${profile.emisCommits.total}`} label="EMIS commits" Icon={GitCommitHorizontal} />
            <Stat value={profile.joined} label={`Joined ${profile.company}`} Icon={CalendarDays} />
          </dl>
        </aside>
      </div>
    </Section>
  );
};

export default AboutNeofetch;
