import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { NAVIGATE_EVENT } from "@/lib/navigation";
import { Check } from "lucide-react";
import { projects } from "@/data/profile";
import ProjectIndex from "./ProjectIndex";
import ProjectTile from "./ProjectTile";
import Section from "./Section";

const ProjectsExplorer = () => {
  const [filter, setFilter] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const reveal = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (projects.some((project) => project.id === id)) flushSync(() => setFilter(null));
    };
    window.addEventListener(NAVIGATE_EVENT, reveal);
    return () => window.removeEventListener(NAVIGATE_EVENT, reveal);
  }, []);
  const techs = useMemo(() => Array.from(new Set(projects.flatMap((p) => p.stack))), []);
  const match = (stack: string[]) => !filter || stack.includes(filter);
  const count = projects.filter((p) => match(p.stack)).length;
  const pick = (t: string | null) => {
    setFilter(t);
    setTick((n) => n + 1);
  };
  const chip = "chip chip-link pin aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground";

  return (
    <Section id="projects" title="Projects" eyebrow="Treasure maps" cv={false}>
      <div role="group" aria-label="Filter by technology" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        <button type="button" aria-pressed={filter === null} onClick={() => pick(null)} className={`${chip} shrink-0`}>
          {filter === null && <Check className="mr-1 h-3 w-3" aria-hidden />}All
        </button>
        {techs.map((t) => (
          <button key={t} type="button" aria-pressed={filter === t} onClick={() => pick(filter === t ? null : t)} className={`${chip} shrink-0`}>
            {filter === t && <Check className="mr-1 h-3 w-3" aria-hidden />}
            {t}
          </button>
        ))}
      </div>
      <p role="status" aria-live="polite" className="mono-label mb-6 mt-3">
        Showing {count} of {projects.length} projects
      </p>
      <div className="grid gap-4 md:grid-cols-12">
        {projects.map((p, i) => (
          <ProjectTile
            key={p.title}
            p={p}
            i={i}
            hidden={!match(p.stack)}
            anim={filter ? (tick % 2 ? "tile-a" : "tile-b") : ""}
            className={p.featured ? "md:col-span-12" : "md:col-span-12 lg:col-span-6"}
          />
        ))}
      </div>
      <ProjectIndex />
    </Section>
  );
};

export default ProjectsExplorer;
