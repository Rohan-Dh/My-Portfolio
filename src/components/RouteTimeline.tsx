import { useRef } from "react";
import { Github } from "lucide-react";
import { experience } from "@/data/profile";
import { useTimeline } from "@/hooks/use-timeline";
import { experienceId, isEvidence } from "@/lib/skill-evidence";
import { useSkill } from "@/lib/skill-context";
import ChipList from "./ChipList";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

// A 2px route line scrubs in with scroll; each milestone dot turns solid while its entry is in the middle band.
const RouteTimeline = () => {
  const root = useRef<HTMLDivElement>(null);
  const { skill } = useSkill();

  useTimeline(root);

  return (
    <div ref={root} className="relative pl-6 md:pl-0">
      <div aria-hidden className="absolute bottom-1 left-[7px] top-1 w-0.5 bg-border md:left-[176px]">
        <div className="tl-fill h-full w-full bg-primary" />
      </div>
      <div className="rows space-y-12">
        {experience.map((e, i) => (
          <article
            key={e.role + e.dates}
            id={experienceId(i)}
            data-reveal
            data-hit={isEvidence(skill, experienceId(i))}
            className="row tl-item relative scroll-mt-14 gap-x-8 rounded-[10px] data-[hit=true]:ring-2 data-[hit=true]:ring-primary data-[hit=true]:ring-offset-8 data-[hit=true]:ring-offset-background md:grid md:grid-cols-[160px_1fr]"
          >
            <span aria-hidden className="tl-dot absolute -left-[22px] top-2 h-3 w-3 rounded-full border-2 border-primary bg-primary md:left-[171px]" />
            <p className="mono-label pt-1">{e.dates}</p>
            <div className="md:pl-6">
              <h3 className="text-xl font-semibold leading-tight">
                {e.role} · {e.company}
              </h3>
              {e.place && <p className="mono-label mt-1">{e.place}</p>}
              {e.summary && <p className="mt-3 max-w-[65ch] text-muted-foreground">{e.summary}</p>}
              <ul className="mt-3 max-w-[65ch] space-y-1.5">
                {e.bullets.map((b) => (
                  <li key={b} className="tl-bullet">
                    {b}
                  </li>
                ))}
              </ul>
              {e.tech && <ChipList items={e.tech} link />}
              {e.link && (
                <a href={e.link.href} {...ext} className="link-icon mt-2" aria-label={`${e.company}: ${e.link.label} (opens in new tab)`}>
                  <Github className="h-4 w-4" aria-hidden /> {e.link.label}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default RouteTimeline;
