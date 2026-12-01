import { skills } from "@/data/profile";
import { evidenceFor } from "@/lib/skill-evidence";
import { useSkill } from "@/lib/skill-context";
import Section from "./Section";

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
            <dt className="shelf-plate mono-label">{g.group}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2 pb-1">
                {g.items.map((i) => {
                  const n = evidenceFor(i).length;
                  return (
                    <li key={i}>
                      <button type="button" className="keycap rope-tag" aria-pressed={skill === i} onClick={() => select(skill === i ? "" : i)}>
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
      <div role="status" className="mt-8 min-h-[3.5rem] rounded-md border border-border bg-card p-4">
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
