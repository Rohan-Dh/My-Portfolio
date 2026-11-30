import { useState } from "react";
import { ExternalLink, Github } from "lucide-react";
import { isEvidence, projectId } from "@/lib/skill-evidence";
import { useSkill } from "@/lib/skill-context";
import type { Project } from "@/data/profile";
import ChipList from "./ChipList";
import SpotCard from "./SpotCard";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const firstSentence = (s: string) => {
  const i = s.indexOf(". ");
  return i < 0 ? s : s.slice(0, i + 1);
};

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
  const hit = isEvidence(skill, projectId(i));
  const panel = `case-${i}`;
  return (
    <SpotCard
      as="article"
      id={projectId(i)}
      hidden={hidden}
      data-hit={hit}
      data-cursor="open"
      style={{ animationDelay: `${i * 40}ms` }}
      className={`window tile scroll-mt-14 ${anim} ${className}`}
    >
      <div className="window-bar" aria-hidden>
        <i />
        <i />
        <i />
        <span className="ml-2">treasure map · {String(i + 1).padStart(2, "0")}</span>
        {hit && <span className="ml-auto text-foreground">uses {skill}</span>}
      </div>
      <div className="p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={`font-semibold leading-tight ${p.featured ? "text-[1.75rem]" : "text-xl"}`}>{p.title}</h3>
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
          <button
            type="button"
            className="js-only min-h-[44px] items-center rounded-md px-1 font-mono text-[13px] text-primary-strong underline-offset-4 hover:underline"
            aria-expanded={open}
            aria-controls={panel}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close case study" : "Open case study"}
          </button>
        </div>
        <div id={panel} className="cs-panel" data-open={open}>
          <div>
            <div className="mt-4 border-t border-border pt-4">
              <p className="mono-label">What I built</p>
              <p className="mt-2 max-w-[65ch]">{p.description}</p>
            </div>
          </div>
        </div>
      </div>
    </SpotCard>
  );
};

export default ProjectTile;
