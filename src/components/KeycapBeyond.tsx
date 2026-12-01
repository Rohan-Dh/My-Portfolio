import { Bike, Github, Keyboard, Ship, Sparkles, Terminal } from "lucide-react";
import { beyond } from "@/data/profile";
import GrandLine from "./GrandLine";
import Section from "./Section";

const icons = { terminal: Terminal, github: Github, keyboard: Keyboard, bike: Bike, sparkles: Sparkles, ship: Ship };

const KeycapBeyond = () => (
  <Section id="beyond" title="Beyond code" eyebrow="Shore leave">
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
      {beyond.map((b, i) => {
        const Icon = icons[b.icon];
        const sea = b.icon === "ship";
        return (
          <article
            key={b.title}
            data-reveal
            className={`group relative rounded-[12px] border border-input bg-cap p-5 shadow-[0_3px_0_hsl(var(--cap-edge))] transition-[transform,box-shadow] duration-100 hover:translate-y-[3px] hover:shadow-none focus-within:translate-y-[3px] focus-within:shadow-none active:translate-y-[3px] active:shadow-none ${i === 0 || sea ? "md:col-span-2" : ""} ${sea ? "lg:col-span-6 overflow-hidden" : i < 3 ? "lg:col-span-2" : "lg:col-span-3"}`}
          >
            <Icon className="h-5 w-5 text-muted-foreground transition-colors duration-100 group-hover:text-primary-strong group-active:text-primary-strong" aria-hidden />
            <h3 className="mt-3 font-display text-xl font-normal tracking-[0.02em]">{b.title}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{b.text}</p>
            {sea && (
              <div className="-mx-5 -mb-5 mt-4 border-t border-input">
                <GrandLine />
              </div>
            )}
          </article>
        );
      })}
    </div>
  </Section>
);

export default KeycapBeyond;
