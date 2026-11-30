import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { profile, sections } from "@/data/profile";
import { useActiveSection } from "@/hooks/use-active-section";
import { setMotion, useMotionPref } from "@/hooks/use-motion-pref";
import { useNepalClock } from "@/hooks/use-nepal-clock";
import ThemeToggle from "./ThemeToggle";
import CommandHint from "./CommandHint";

const ids = sections.map((s) => s.id);

const MotionToggle = ({ className = "" }: { className?: string }) => {
  const { motion, system } = useMotionPref();
  return (
    <button
      type="button"
      aria-pressed={motion}
      aria-label={system ? "Motion (off: your system prefers reduced motion)" : "Motion"}
      aria-disabled={system}
      onClick={() => !system && setMotion(!motion)}
      className={`inline-flex h-11 items-center gap-1.5 rounded-md border border-input px-3 font-mono text-[12px] hover:border-primary ${className}`}
    >
      <span aria-hidden className={`h-2 w-2 rounded-full ${motion ? "bg-primary" : "bg-muted-foreground"}`} />
      motion {motion ? "on" : "off"}
    </button>
  );
};

const StatusBar = ({ onOpenPalette }: { onOpenPalette: () => void }) => {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(ids);
  const clock = useNepalClock();
  const bar = useRef<HTMLDivElement>(null);

  // Scroll progress: one passive listener writing a transform, no state and no layout reads.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.current?.style.setProperty("transform", `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`);
    };
    const onScroll = () => (raf ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-11 border-b border-border bg-background/85 backdrop-blur">
      <div
        ref={bar}
        aria-hidden
        className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-primary motion-reduce:hidden [.motion-off_&]:hidden"
      />
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-4 md:px-8 xl:px-12">
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center">
            {sections.map((s) => (
              <li key={s.id} className="relative">
                <a
                  href={`#${s.id}`}
                  aria-label={`Section: ${s.label}`}
                  aria-current={active === s.id ? "location" : undefined}
                  className="group flex h-11 w-9 items-center justify-center rounded-md"
                >
                  <span
                    aria-hidden
                    className={`block rounded-full border transition-all duration-150 ${
                      active === s.id ? "h-3 w-3 border-primary bg-primary" : "h-2 w-2 border-input bg-transparent group-hover:h-3 group-hover:w-3 group-hover:border-primary"
                    }`}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-[44px] z-10 -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-1.5 py-0.5 font-mono text-[11px] text-background opacity-0 transition-opacity group-focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
                  >
                    {s.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#top" className="inline-flex min-h-[44px] items-center font-mono text-[13px] font-medium md:hidden">
          rohan@arch:~
        </a>
        <p aria-hidden className="hidden font-mono text-[12px] text-muted-foreground md:block">
          rohan@arch:~
        </p>
        <div className="flex items-center gap-1 md:gap-1.5">
          <p className="hidden min-w-[9ch] font-mono text-[12px] text-muted-foreground md:block" suppressHydrationWarning>
            NPT {clock ?? "--:--"}
          </p>
          <CommandHint onClick={onOpenPalette} />
          <MotionToggle className="hidden md:inline-flex" />
          <ThemeToggle />
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-input md:hidden"
          >
            {open ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Sections" className="absolute inset-x-0 top-11 max-h-[calc(100svh-2.75rem)] overflow-y-auto border-b border-border bg-background px-4 pb-3 md:hidden">
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[44px] items-center font-mono text-sm uppercase tracking-[0.08em] text-muted-foreground hover:text-primary"
                >
                  {s.label}
                </a>
              </li>
            ))}
            <li>
              <a href={profile.resume} download className="flex min-h-[44px] items-center font-mono text-sm uppercase tracking-[0.08em] text-muted-foreground hover:text-primary">
                Résumé
              </a>
            </li>
            <li className="pt-1">
              <MotionToggle />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
};

export default StatusBar;
