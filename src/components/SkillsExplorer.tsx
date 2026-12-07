import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Braces, Code2, Compass, Database, Layers3, LayoutTemplate, Network, Server, Wrench } from "lucide-react";
import { skills } from "@/data/profile";
import { stackIcons } from "@/data/stack-icons";
import { evidenceFor } from "@/lib/skill-evidence";
import { useSkill } from "@/lib/skill-context";
import { useMotionPref } from "@/hooks/use-motion-pref";
import { useSkillMagnet } from "@/hooks/use-skill-magnet";
import AnimatedBeam from "./bits/AnimatedBeam";
import CompassRose from "./CompassRose";
import Section from "./Section";
import "./SkillsExplorer.css";

const categories = [
  { group: "Backend", id: "backend", icon: Server, note: "The request starts here.", caption: "APIs & authentication" },
  { group: "Data & queues", id: "data", icon: Database, note: "Store it. Queue it. Deliver it.", caption: "Persistence & background jobs" },
  { group: "Infra & tools", id: "infra", icon: Wrench, note: "From a local shell to a live server.", caption: "Deployment & workflow" },
  { group: "Languages", id: "languages", icon: Code2, note: "The foundations underneath.", caption: "Code & queries" },
  { group: "Frontend (secondary)", id: "frontend", icon: LayoutTemplate, note: "The other side of the request.", caption: "A supporting toolkit" },
];
const alias: Record<string, string> = { "MySQL/MariaDB": "MySQL", "Linux (Arch)": "Linux", Django: "Django/DRF", "Django REST Framework": "Django/DRF" };
const initials: Record<string, string> = { "REST APIs": "API", "JWT/OAuth 2.0": "JWT", "Django REST Framework": "DRF", "Tailwind CSS": "TW", "DNS (BIND)": "DNS", "SSL/TLS": "TLS", WebSockets: "WS", BullMQ: "BQ", TypeORM: "TO", Postman: "PM" };
const total = skills.reduce((sum, category) => sum + category.items.length, 0);
const selectionAliases = new Map([["Linux", "Linux (Arch)"], ["MySQL", "MySQL/MariaDB"], ["Django/DRF", "Django"]]);

function SkillGlyph({ name }: { name: string }) {
  const brand = stackIcons.find((entry) => entry.name === (alias[name] ?? name) && entry.d);
  return brand ? <svg viewBox="0 0 24 24" aria-hidden focusable="false"><path d={brand.d} /></svg> : <span aria-hidden>{initials[name] ?? name.slice(0, 2)}</span>;
}

const nodes = [
  { name: "TypeScript", x: 78, y: 54, curve: -34 },
  { name: "Node.js", x: 58, y: 150, curve: -28 },
  { name: "PostgreSQL", x: 100, y: 246, curve: 48 },
  { name: "Redis", x: 402, y: 54, curve: -34 },
  { name: "Docker", x: 422, y: 150, curve: -28 },
  { name: "BullMQ", x: 380, y: 246, curve: 48 },
] as const;

function StackMap({ skill }: { skill: string }) {
  return (
    <div className="skills-map" aria-hidden="true">
      <svg viewBox="0 0 480 300" className="skills-map-lines" focusable="false">
        <circle cx="240" cy="150" r="112" className="skills-map-orbit" />
        <circle cx="240" cy="150" r="77" className="skills-map-orbit skills-map-orbit-inner" />
        {nodes.map((node, index) => <AnimatedBeam key={node.name} from={[node.x, node.y]} to={[240, 150]} curvature={node.curve} delay={index * -0.65} />)}
      </svg>
      {nodes.map((node) => (
        <div key={node.name} className="skills-map-node" data-active={skill === node.name} style={{ left: `${node.x / 4.8}%`, top: `${node.y / 3}%` }}>
          <span className="skills-map-glyph"><SkillGlyph name={node.name} /></span>
          <span className="skills-map-label">{node.name}</span>
        </div>
      ))}
      <div className="skills-map-core"><CompassRose /><span>Backend</span></div>
    </div>
  );
}

function SkillEvidence({ skill }: { skill: string }) {
  const evidence = evidenceFor(skill);
  return (
    <div className="skills-evidence-content" key={skill}>
      {evidence.length > 0 ? <>
        <p className="skills-evidence-caption">Find it in the work</p>
        <ul className="skills-evidence-links">
          {evidence.map((entry) => <li key={entry.id}><a href={`#${entry.id}`}><span>{entry.label}</span><ArrowUpRight aria-hidden /></a></li>)}
        </ul>
      </> : <p className="skills-no-evidence">Part of my toolkit. No featured work is tagged with this technology yet.</p>}
    </div>
  );
}

export default function SkillsExplorer() {
  const { skill: selection, select } = useSkill();
  const skill = selectionAliases.get(selection) ?? selection;
  const { motion, fine } = useMotionPref();
  const root = useRef<HTMLDivElement>(null);
  const chart = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useSkillMagnet(root, motion && fine);
  useEffect(() => {
    const el = chart.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const count = skill ? evidenceFor(skill).length : 0;
  const unlisted = !!skill && !skills.some((group) => group.items.includes(skill));
  return (
    <Section id="skills" title="Skills" eyebrow="The engine room">
      <div className="skills-intro" data-reveal>
        <p>A stack with a purpose.<br /><span>Built behind the scenes.</span></p>
        <div><span className="skills-inventory">{total} technologies <i /> {String(categories.length).padStart(2, "0")} disciplines</span><p>Pick a technology. Follow it to the work.<ArrowDownRight aria-hidden /></p></div>
      </div>
      <div ref={root} className="skills-workbench" data-running={motion && visible}>
        <div ref={chart} className="skills-chart" data-unlisted={unlisted} data-reveal>
          <div className="skills-chart-heading"><span><Network aria-hidden /> The connected stack</span><span className="skills-live-dot" aria-hidden /></div>
          <StackMap skill={skill} />
          <div className="skills-chart-copy"><span className="skills-chart-kicker">One request. Many moving parts.</span><p>Backend at the core.</p></div>
          <div className="skills-inspector">
            <div className="skills-inspector-top"><span><Compass aria-hidden /> Field notes</span>{skill && <button className="js-only" type="button" onClick={() => select("")} aria-label="Clear selected skill">Clear <span aria-hidden>×</span></button>}</div>
            {skill ? <><div className="skills-selected"><span className="skills-selected-glyph"><SkillGlyph name={skill} /></span><div><span className="skills-selected-label">Selected technology</span><p>{skill}</p></div></div><div className="skills-desktop-evidence"><SkillEvidence skill={skill} /></div></> : <div className="skills-inspector-empty"><Layers3 aria-hidden /><p>Trace the tools to the work.<span>Choose a skill to explore the projects and experience behind it.</span></p></div>}
          </div>
          <div className="skills-chart-footer"><Braces aria-hidden /><span>APIs · databases · background workers</span></div>
        </div>
        <div className="skills-categories">
          {categories.map((category, index) => {
            const group = skills.find((entry) => entry.group === category.group)!;
            const active = group.items.includes(skill);
            const Icon = category.icon;
            return (
              <article key={category.id} className="skills-category" data-category={category.id} data-selected={active} data-reveal aria-labelledby={`skills-${category.id}-h`}>
                <div className="skills-category-top"><span className="skills-category-icon"><Icon aria-hidden /></span><span className="skills-category-caption">{category.caption}</span><span className="skills-category-index" aria-hidden>{String(index + 1).padStart(2, "0")}</span></div>
                <h3 id={`skills-${category.id}-h`}>{category.group}</h3>
                <p className="skills-category-note">{category.note}</p>
                <ul className="skills-tokens">
                  {group.items.map((name) => <li key={name}><button type="button" className="skills-token" aria-pressed={skill === name} aria-controls="skills-selection-status" onClick={() => select(skill === name ? "" : name)}><span className="skills-token-body"><span className="skills-token-glyph"><SkillGlyph name={name} /></span><span>{name}</span></span><span className="skills-token-dot" aria-hidden /></button></li>)}
                </ul>
                {active && <div className="skills-mobile-evidence"><p className="skills-evidence-caption">{skill}</p><SkillEvidence skill={skill} /></div>}
              </article>
            );
          })}
        </div>
      </div>
      <p id="skills-selection-status" role="status" className="sr-only">{skill ? `${skill} selected. ${count ? `${count} work ${count === 1 ? "reference" : "references"} available.` : "No featured work is tagged with this technology yet."}` : "Choose a skill to find related work."}</p>
    </Section>
  );
}
