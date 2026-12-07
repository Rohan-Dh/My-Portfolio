import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { profile, sections } from "@/data/profile";
import { useActiveSection } from "@/hooks/use-active-section";
import { useNepalClock } from "@/hooks/use-nepal-clock";
import { ShipG } from "./Waves";
import ThemeToggle from "./ThemeToggle";
import CommandHint from "./CommandHint";

const ids = sections.map((s) => s.id);

const StatusBar = ({ onOpenPalette }: { onOpenPalette: () => void }) => {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(ids);
  const clock = useNepalClock();
  const sea = useRef<HTMLDivElement>(null);

  // Measure on layout changes; scrolling only writes a transform once per frame.
  useEffect(() => {
    let raf = 0;
    let max = 0;
    const update = () => {
      raf = 0;
      sea.current?.style.setProperty("--sp", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    };
    const onScroll = () => (raf ||= requestAnimationFrame(update));
    const measure = () => { max = document.documentElement.scrollHeight - window.innerHeight; onScroll(); };
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    window.addEventListener("resize", measure);
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      resize.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header className="glass fixed inset-x-0 top-0 z-40 h-11 border-b !shadow-[inset_0_-1px_0_hsl(0_0%_100%/0.25)]">
      <div ref={sea} aria-hidden style={{ "--sp": 0 } as React.CSSProperties} className="pointer-events-none absolute inset-x-0 bottom-0 z-10 motion-reduce:hidden [.motion-off_&]:hidden">
        <div className="sea-line h-[3px]" style={{ transform: "scaleX(var(--sp))" }} />
        <svg viewBox="-12 -14 24 24" className="absolute bottom-[1px] hidden h-4 w-4 md:block" style={{ left: "calc(var(--sp) * (100% - 16px))" }} focusable="false">
          <ShipG />
        </svg>
      </div>
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-4 md:px-8 xl:px-12">
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center">
            {sections.map((s) => (
              <li key={s.id} className="relative">
                <a
                  href={`#${s.id}`}
                  aria-label={`Section: ${s.label}`}
                  aria-current={active === s.id ? "location" : undefined}
                  className="group flex h-11 w-11 items-center justify-center rounded-md"
                >
                  <span aria-hidden className="island" data-active={active === s.id} />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-[44px] z-10 -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-1.5 py-0.5 font-display text-[13px] tracking-[0.04em] text-background opacity-0 transition-opacity group-focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
                  >
                    {s.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#top" className="inline-flex min-h-[44px] items-center font-display text-[15px] font-normal tracking-[0.04em] md:hidden">
          rohan@arch:~
        </a>
        <p aria-hidden className="hidden font-display text-[14px] tracking-[0.04em] text-muted-foreground lg:block">
          rohan@arch:~
        </p>
        <div className="flex items-center gap-1 md:gap-1.5">
          <p className="hidden min-w-[9ch] font-display text-[14px] tracking-[0.04em] text-muted-foreground md:block" suppressHydrationWarning>
            NPT {clock ?? "--:--"}
          </p>
          <CommandHint onClick={onOpenPalette} />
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
                  className="flex min-h-[44px] items-center font-display text-base tracking-[0.05em] text-muted-foreground hover:text-primary"
                >
                  {s.label}
                </a>
              </li>
            ))}
            <li>
              <a href={profile.resume} download className="flex min-h-[44px] items-center font-display text-base tracking-[0.05em] text-muted-foreground hover:text-primary">
                Résumé
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
};

export default StatusBar;
