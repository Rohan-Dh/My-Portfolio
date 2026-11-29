import { useState } from "react";
import { Github, Linkedin, Mail, Menu, X } from "lucide-react";
import { profile, sections } from "@/data/profile";
import { useActiveSection } from "@/hooks/use-active-section";
import ThemeToggle from "./ThemeToggle";
import CommandHint from "./CommandHint";

const ids = sections.map((s) => s.id);

const iconLink =
  "inline-flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:text-primary";

const Header = ({ onOpenPalette }: { onOpenPalette: () => void }) => {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(ids);

  return (
    <header className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:py-20">
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur lg:hidden">
        <a href="#about" className="inline-flex min-h-[44px] items-center font-medium">
          {profile.name}
        </a>
        <div className="flex items-center gap-2">
          <CommandHint onClick={onOpenPalette} />
          <ThemeToggle />
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border"
          >
            {open ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
          </button>
        </div>
        {open && (
          <nav
            id="mobile-nav"
            aria-label="Sections"
            className="absolute inset-x-0 top-14 border-b border-border bg-background px-4 pb-3"
          >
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
            </ul>
          </nav>
        )}
      </div>

      <div className="pt-24 lg:pt-0">
        <p className="mb-4 font-mono text-sm text-muted-foreground" aria-hidden="true">
          <span className="text-primary">rohan@arch</span>:~$ whoami<span className="caret" />
        </p>
        <h1 className="text-[clamp(2.25rem,5vw+1rem,3.5rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
          {profile.name}
        </h1>
        <p className="mt-3 text-xl font-medium">{profile.title}</p>
        <p className="mt-4 max-w-xs text-muted-foreground">{profile.pitch}</p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-signal/40 bg-signal/5 px-3 py-1 font-mono text-[12px] uppercase tracking-[0.08em] text-signal">
          <span aria-hidden>●</span> {profile.status}
        </p>

        <nav aria-label="Sections" className="mt-10 hidden lg:block">
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "location" : undefined}
                  className={`group flex min-h-[32px] items-center gap-3 font-mono text-[12px] uppercase tracking-[0.08em] ${
                    active === s.id ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`h-px bg-current transition-all duration-200 ${active === s.id ? "w-12 text-primary" : "w-6 group-hover:w-10"}`}
                  />
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mt-8 flex items-center gap-2 lg:mt-0">
        <a className={iconLink} href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in new tab)">
          <Github className="h-5 w-5" aria-hidden />
        </a>
        <a className={iconLink} href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in new tab)">
          <Linkedin className="h-5 w-5" aria-hidden />
        </a>
        <a className={iconLink} href={`mailto:${profile.email}`} aria-label="Email Rohan">
          <Mail className="h-5 w-5" aria-hidden />
        </a>
        <div className="hidden items-center gap-2 lg:contents">
          <CommandHint onClick={onOpenPalette} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;
