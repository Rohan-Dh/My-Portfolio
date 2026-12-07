import { useState } from "react";
import { ArrowUpRight, Bike, Github, Keyboard, Palette, Ship, Sparkles, Terminal } from "lucide-react";
import { beyond, profile } from "@/data/profile";
import ShoreCard from "./bits/ShoreCard";
import { DesktopScene, ExplorationScene, KeyboardScene, MotorcycleScene, OpenSourceScene, VoyageScene } from "./ShoreVisuals";
import Section from "./Section";
import "./shore-leave.css";

const icons = { terminal: Terminal, github: Github, keyboard: Keyboard, bike: Bike, sparkles: Sparkles, ship: Ship };
const layouts = ["Tiled", "Stacked", "Focus"] as const;
const lightingNames = ["Amber", "Ocean", "Coral"];
const order = ["terminal", "keyboard", "ship", "bike", "sparkles", "github"] as const;
const interests = order.map((icon) => beyond.find((interest) => interest.icon === icon)!);

export default function KeycapBeyond() {
  const [layout, setLayout] = useState<(typeof layouts)[number]>("Tiled");
  const [lighting, setLighting] = useState(0);
  return (
    <Section id="beyond" title="Beyond code" eyebrow="Shore leave">
      <div className="shore-intro" data-reveal><p>Off the clock.<br /><span>Still curious.</span></p><div><span>{String(beyond.length).padStart(2, "0")} interests · one curious mind</span><p>A few things that make me, me.</p></div></div>
      <div className="shore-grid">
        {interests.map((interest, index) => {
          const key = interest.icon;
          const visual = key === "terminal" ? <DesktopScene layout={layout.toLowerCase()} /> : key === "keyboard" ? <KeyboardScene lighting={lighting} /> : key === "bike" ? <MotorcycleScene /> : key === "github" ? <OpenSourceScene /> : key === "sparkles" ? <ExplorationScene /> : <VoyageScene />;
          return (
            <ShoreCard key={key} id={key} number={index + 1} title={interest.title} description={interest.text} Icon={icons[key]} visual={visual}>
              {key === "terminal" && <div role="group" aria-label="Desktop layout" className="shore-layout-picker js-only">{layouts.map((value) => <button type="button" key={value} aria-pressed={layout === value} onClick={() => setLayout(value)}>{value}</button>)}</div>}
              {key === "keyboard" && <><button type="button" className="shore-text-action js-only" onClick={() => setLighting((value) => (value + 1) % lightingNames.length)}><Palette aria-hidden />Change keyboard lighting</button><span role="status" className="sr-only">{lightingNames[lighting]} keyboard lighting</span></>}
              {key === "github" && <a className="shore-text-action" href={profile.github} target="_blank" rel="noopener noreferrer">Find me on GitHub<ArrowUpRight aria-hidden /></a>}
              {key === "sparkles" && <a className="shore-text-action" href="#skills">Explore my toolkit<ArrowUpRight aria-hidden /></a>}
              {key === "ship" && <span className="shore-voyage-stamp">No destination. Just the adventure.</span>}
            </ShoreCard>
          );
        })}
      </div>
    </Section>
  );
}
