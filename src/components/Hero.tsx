import { ArrowRight, Download, Mail } from "lucide-react";
import { profile } from "@/data/profile";
import { wrap } from "@/lib/layout";
import PortraitLens from "./PortraitLens";
import RoleCycler from "./RoleCycler";
import ShellPane from "./ShellPane";
import CtaLink from "./CtaLink";
import SeaBackdrop from "./SeaBackdrop";
import { Waves } from "./Waves";

const cta = "relative inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md px-5 text-sm font-medium transition-[opacity,transform] active:scale-[0.98] md:min-h-[44px]";

const Hero = () => (
  <section id="top" aria-labelledby="top-h">
    <div className="hero-static relative overflow-x-clip">
    <SeaBackdrop />
    <Waves className="absolute inset-x-0 bottom-0 h-10 md:h-14" />
    <div className={`${wrap} relative pb-14 pt-20 md:pb-[72px] lg:pb-24 lg:pt-28`}>
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8 lg:min-h-[min(calc(100svh-12rem),720px)]">
        <div className="min-w-0 [container-type:inline-size] lg:col-span-7">
          <p className="mb-4 font-mono text-sm text-muted-foreground" aria-hidden>
            <span className="text-primary-strong">Captain's log</span> · {profile.location}<span className="caret" />
          </p>
          <h1 id="top-h" className="text-[clamp(2.75rem,9vw+0.5rem,8.5rem)] font-display font-normal leading-[0.95] tracking-[0.01em] lg:whitespace-nowrap lg:text-[clamp(3rem,11.5cqi,8.5rem)]">
            <span className="h1-line">
              <span className="block lg:inline">Rohan</span> <span className="block lg:inline">Dhungana</span>
            </span>
          </h1>
          <RoleCycler />
          <p className="mt-5 max-w-[52ch] text-xl leading-normal text-muted-foreground">{profile.pitch}</p>
          <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <li>Nest Nepal (NestSMS) · since Feb 2026</li>
            <li>{profile.location}</li>
            <li>
              <span className="inline-flex items-center gap-2 rounded-full border border-signal/50 bg-signal/5 px-3 py-1 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-signal">
                <span aria-hidden>●</span> {profile.status}
              </span>
            </li>
          </ul>
          <div className="mt-8 flex flex-col gap-3 md:flex-row md:flex-wrap">
            <CtaLink tone="primary" href={profile.resume} download className={`${cta} btn-rope hover:opacity-90 md:flex-1 lg:flex-none`}>
              <Download className="h-4 w-4" aria-hidden /> Download résumé
            </CtaLink>
            <a href={`mailto:${profile.email}`} className={`${cta} btn-rope border-2 border-input hover:border-primary md:flex-1 lg:flex-none`}>
              <Mail className="h-4 w-4" aria-hidden /> Email
            </a>
            <a href="#projects" className={`${cta} group hover:text-primary-strong md:w-full lg:w-auto`}>
              Explore work <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </a>
          </div>
        </div>
        <div className="poster-tilt lg:col-span-5">
          <PortraitLens />
        </div>
      </div>
    </div>
    </div>
    <div className="deck wave-edge pb-14 pt-10 md:pb-[72px]">
      <div className={wrap}>
        <p className="mono-label mb-4 text-tty-dim" aria-hidden>
          Below deck · ship's log
        </p>
        <ShellPane />
      </div>
    </div>
  </section>
);

export default Hero;
