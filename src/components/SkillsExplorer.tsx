import { Code2, Compass, Database, LayoutTemplate, Server, Wrench } from "lucide-react";
import { skills } from "@/data/profile";
import { stackIcons } from "@/data/stack-icons";
import { evidenceFor } from "@/lib/skill-evidence";
import { useSkill } from "@/lib/skill-context";
import Section from "./Section";

const groupIcon: Record<string, typeof Code2> = {
  Languages: Code2,
  Backend: Server,
  "Data & queues": Database,
  "Infra & tools": Wrench,
  "Frontend (secondary)": LayoutTemplate,
};
// Skill name -> brand glyph (stack-icons names differ for a few). Near-black brands use the text colour so they read in dark mode.
const alias: Record<string, string> = { "MySQL/MariaDB": "MySQL", "Linux (Arch)": "Linux", Django: "Django/DRF", "Django REST Framework": "Django/DRF" };
const DARK = ["#000000", "#2D3748", "#003545", "#092E20"];
const glyph = (name: string) => stackIcons.find((t) => t.name === (alias[name] ?? name) && t.d);

// Each skill is a keycap button. Selecting one lists where it shows up, matching tech/stack arrays only.
const SkillsExplorer = () => {
  const { skill, select } = useSkill();
  const evidence = skill ? evidenceFor(skill) : [];
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView();
  };

  return (
    <Section id="skills" title="Skills" eyebrow="Arsenal">
      <dl data-reveal className="grid gap-x-6 gap-y-8 md:grid-cols-2">
        {skills.map((g) => (
          <div key={g.group} className="shelf md:[&:last-child:nth-child(odd)]:col-span-2">
            <dt className="shelf-head">
              {(() => {
                const Icon = groupIcon[g.group] ?? Code2;
                return (
                  <span aria-hidden className="shelf-medal">
                    <Icon className="h-5 w-5" />
                  </span>
                );
              })()}
              <span className="shelf-plate font-display">{g.group}</span>
              <span aria-hidden className="shelf-count mono-label">
                {String(g.items.length).padStart(2, "0")} aboard
              </span>
            </dt>
            <dd>
              <ul className="flex flex-wrap gap-2 pb-1">
                {g.items.map((i) => {
                  const n = evidenceFor(i).length;
                  const ic = glyph(i);
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        className={`keycap rope-tag ${ic ? "has-ico" : ""}`}
                        aria-pressed={skill === i}
                        onClick={() => select(skill === i ? "" : i)}
                        style={ic && !DARK.includes(ic.hex) ? ({ "--brand": ic.hex } as React.CSSProperties) : undefined}
                      >
                        {ic && (
                          <svg aria-hidden viewBox="0 0 24 24" className="sk-ico">
                            <path d={ic.d} />
                          </svg>
                        )}
                        {i}
                        {skill === i && n > 0 && (
                          <span aria-hidden className="absolute -right-1.5 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 font-display text-[12px] text-background">
                            {n}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
      <div role="status" className="skill-log mt-8 min-h-[3.5rem] rounded-md border border-l-4 border-border border-l-[hsl(var(--brass))] bg-card p-4">
        <Compass aria-hidden className="h-5 w-5 shrink-0 text-primary-strong" />
        {!skill && <p className="text-muted-foreground">Select a skill to see where it shows up.</p>}
        {skill && evidence.length === 0 && <p>{skill}: listed skill, not tagged on a featured project.</p>}
        {skill && evidence.length > 0 && (
          <p>
            <span className="mono-label mr-2">{skill} shows up in</span>
            {evidence.map((e, i) => (
              <span key={e.id}>
                {i > 0 && ", "}
                <a href={`#${e.id}`} onClick={go(e.id)} className="link-u font-display font-normal tracking-[0.02em] text-primary-strong">
                  {e.label}
                </a>
              </span>
            ))}
          </p>
        )}
      </div>
    </Section>
  );
};

export default SkillsExplorer;
