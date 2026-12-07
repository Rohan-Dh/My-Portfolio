import { useState, type CSSProperties } from "react";
import { useTheme } from "next-themes";
import { useMotionPref } from "@/hooks/use-motion-pref";
import { ExternalLink, Github } from "lucide-react";
import { isEvidence, projectId } from "@/lib/skill-evidence";
import { useSkill } from "@/lib/skill-context";
import type { Project } from "@/data/profile";
import ChipList from "./ChipList";
import SpotlightCard from "./bits/SpotlightCard";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const firstSentence = (s: string) => {
  const i = s.indexOf(". ");
  return i < 0 ? s : s.slice(0, i + 1);
};
const afterFirst = (s: string) => s.slice(firstSentence(s).length).trim();

interface Props {
  p: Project;
  i: number;
  hidden: boolean;
  anim: string;
  className?: string;
}

// Open without JS; with JS the case study starts collapsed (CSS keys off the .js class) and the button toggles it.
const ProjectTile = ({ p, i, hidden, anim, className = "" }: Props) => {
  const [open, setOpen] = useState(false);
  const { skill } = useSkill();
  const { resolvedTheme } = useTheme();
  const { motion, fine } = useMotionPref();
  const hit = isEvidence(skill, projectId(i));
  const panel = `case-${i}`;
  return (
    <SpotlightCard
      id={projectId(i)}
      hidden={hidden}
      data-hit={hit}
      data-reveal="map"
      enabled={motion && fine}
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      spotlightColor={resolvedTheme === "dark" ? "hsl(42 90% 52%)" : "hsl(205 72% 40%)"}
      intensity={0.18}
      ambient={false}
      flare
      grain={0}
      borderGlow={0.6}
      style={{ animationDelay: `${i * 40}ms`, "--spotlight-card-surface": "hsl(var(--card))", "--spotlight-card-border": "transparent", "--spotlight-card-shadow": "var(--win-shadow)" } as CSSProperties}
      className={`window tile spot-card scroll-mt-14 !rounded-[10px] !p-0 ${motion && fine ? "" : "spot-off"} ${anim} ${className}`}
    >
      <article className="flex h-full flex-col">
        <div className="window-bar" aria-hidden>
          <i />
          <i />
          <i />
          <span className="ml-2">treasure map · {String(i + 1).padStart(2, "0")}</span>
          {hit && <span className="ml-auto text-foreground">uses {skill}</span>}
        </div>
        <div className="flex flex-1 flex-col p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`font-display font-normal leading-tight tracking-[0.02em] ${p.featured ? "text-[2rem]" : "text-[1.5rem]"}`}>{p.title}</h3>
            {p.featured && <span className="chip chip-treasure">Treasure</span>}
            {p.badge && <span className="chip border-primary-strong text-foreground">{p.badge}</span>}
          </div>
          <p className="mt-3 max-w-[65ch] text-muted-foreground">{firstSentence(p.description)}</p>
          <ChipList items={p.stack} link />
          <div className="mt-3 flex flex-wrap items-center gap-x-4">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} {...ext} className="link-icon" aria-label={`${p.title}: ${l.label} (opens in new tab)`}>
                {l.kind === "live" ? <ExternalLink className="h-4 w-4" aria-hidden /> : <Github className="h-4 w-4" aria-hidden />}
                {l.label}
              </a>
            ))}
            {!p.featured && (
            <button
              type="button"
              className="js-only min-h-[44px] items-center rounded-md px-1 font-display text-[15px] tracking-[0.03em] text-primary-strong underline-offset-4 hover:underline"
              aria-expanded={open}
              aria-controls={panel}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "Close case study" : "Open case study"}
            </button>
            )}
          </div>
          {p.featured && (
            // The treasure-map motif with a job: the rest of the write-up as a dashed trail of X-marked finds.
            <div className="mt-6">
              <p className="mono-label">What I built</p>
              <ol className="map-trail mt-3 space-y-3">
                {afterFirst(p.description)
                  .split(/,\s+(?:and\s+)?/)
                  .map((t) => (
                    <li key={t} className="relative pl-8">
                      <svg aria-hidden focusable="false" viewBox="0 0 20 20" className="absolute left-0 top-[0.2em] h-4 w-4 text-signal" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                        <path d="M4 4l12 12M16 4L4 16" />
                      </svg>
                      {t.replace(/\.$/, "")}
                    </li>
                  ))}
              </ol>
            </div>
          )}
          {/* The featured card shows its whole write-up above, so only the others keep the toggle */}
          {!p.featured && (
          <div id={panel} className="cs-panel" data-open={open}>
            <div>
              <div className="mt-4 border-t border-border pt-4">
                <p className="mono-label">What I built</p>
                <p className="mt-2 max-w-[65ch]">{p.description}</p>
              </div>
            </div>
          </div>
          )}
        </div>
      </article>
    </SpotlightCard>
  );
};

export default ProjectTile;
