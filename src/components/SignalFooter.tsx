import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, Copy } from "lucide-react";
import { toast } from "@/lib/notifications";
import { profile, sections } from "@/data/profile";
import { useMotionEffect } from "@/hooks/use-gsap-motion";
import { useMotionPref } from "@/hooks/use-motion-pref";
import { useTokens } from "@/hooks/use-tokens";
import { useNepalClock } from "@/hooks/use-nepal-clock";
import { copyEmail } from "@/lib/copy-email";
import { wrap } from "@/lib/layout";
import CtaLink from "./CtaLink";
import MoonSky from "./MoonSky";
import LiquidSea from "./LiquidSea";
import ShinyText from "./bits/ShinyText";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const statuses = [`building at ${profile.company}`, "customizing Omarchy", "exploring developer tools"];
const rows = [profile.name];
const SHINE = { "footer-fg": "hsl(40 38% 92%)", "footer-accent": "hsl(42 90% 60%)" };

const col = "font-display text-[14px] font-normal tracking-[0.08em] text-tty-dim";
const link =
  "link-u inline-flex min-h-[44px] min-w-[44px] items-center rounded-md font-display text-[15px] tracking-[0.04em] text-tty-fg hover:text-tty-accent md:min-h-[34px]";

const Link = ({ children, ...p }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a {...p} data-scramble className={link}>
    {children}
  </a>
);

// Rotates only while on screen and only when motion is allowed; otherwise it stays on the prerendered line.
const StatusLine = () => {
  const { motion } = useMotionPref();
  const ref = useRef<HTMLLIElement>(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!motion || !el) return setI(0);
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(id);
      if (e.isIntersecting) id = window.setInterval(() => setI((n) => (n + 1) % statuses.length), 3500);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(id);
    };
  }, [motion]);
  return (
    <li ref={ref} className="min-h-[1.5rem] text-tty-dim">
      currently: {statuses[i]}
    </li>
  );
};

const SignalFooter = () => {
  const root = useRef<HTMLElement>(null);
  const clock = useNepalClock();
  const { motion } = useMotionPref();
  const shine = useTokens(SHINE);
  const [copied, setCopied] = useState(false);
  const [typed, setTyped] = useState<number | null>(null);
  const copyTimer = useRef(0);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  // The copy key types its own address once when the footer scrolls into view.
  useEffect(() => {
    const el = root.current;
    if (!motion || !el) return;
    let id = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let n = 0;
        setTyped(0);
        id = window.setInterval(() => {
          setTyped(++n);
          if (n >= profile.email.length) {
            clearInterval(id);
            setTyped(null);
          }
        }, 28);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(id);
      setTyped(null);
    };
  }, [motion]);

  // The glyph name supports both mouse and touch, and remains composed under reduced motion.
  const nameRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = nameRef.current;
    if (!el) return;
    let off = () => {};
    let dead = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        void import("@/effects/glyph-name").then((m) => {
          if (!dead) off = m.initGlyphName(el, motion);
        }).catch(() => { /* retain the text name */ });
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => {
      dead = true;
      io.disconnect();
      off();
    };
  }, [motion]);

  // Log Pose needle: loaded when the footer is within one viewport.
  useMotionEffect((g) => {
    const el = root.current;
    if (!el) return;
    let off = () => {};
    let dead = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        void import("@/effects/footer").then((m) => {
          if (!dead) off = m.initFooter(g, el);
        }).catch(() => { /* retain the static compass */ });
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => {
      dead = true;
      io.disconnect();
      off();
    };
  }, []);

  const copy = async () => {
    if (copied) return;
    if (!(await copyEmail(toast))) return;
    setCopied(true);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer ref={root} data-chapter="harbour" className="cv tty footer-harbour wave-edge relative overflow-x-clip bg-tty-bg text-tty-fg">
      <div className={`${wrap} pt-16 md:pt-24`}>
        <div data-reveal="harbour" className="flex items-end justify-between gap-4 md:gap-8">
          <div className="min-w-0">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[hsl(var(--footer-border))] bg-tty-cap/60 px-3 py-1 font-display text-[13px] tracking-[0.08em] text-tty-accent">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-tty-accent shadow-[0_0_8px_hsl(var(--footer-accent))]" />
              Grand Line · Port of Call
            </p>
            <p className="max-w-[18ch] font-display text-[clamp(2rem,5vw,4rem)] font-normal leading-[1.04] tracking-[0.01em]">
              Looking for a crew member?{" "}
              <ShinyText
                text="Let's set sail."
                color={shine["footer-fg"]}
                shineColor={shine["footer-accent"]}
                speed={3}
                shineWidth={40}
                trigger="view"
                disabled={!motion}
              />
            </p>
          </div>

          <div aria-hidden className="footer-compass shrink-0 text-center">
            <svg viewBox="0 0 100 100" className="h-[76px] w-[76px] drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)] sm:h-24 sm:w-24 md:h-32 md:w-32">
              <defs>
                <linearGradient id="lp-bezel" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f4d678" />
                  <stop offset="50%" stopColor="#c79535" />
                  <stop offset="100%" stopColor="#865d18" />
                </linearGradient>
                <radialGradient id="lp-glass" cx="38%" cy="32%" r="65%">
                  <stop offset="0%" stopColor="hsl(212 45% 24%)" />
                  <stop offset="100%" stopColor="hsl(218 52% 9%)" />
                </radialGradient>
              </defs>
              {/* Brass outer case */}
              <circle cx={50} cy={50} r={45} fill="url(#lp-glass)" stroke="url(#lp-bezel)" strokeWidth={4.5} />
              <circle cx={50} cy={50} r={40} fill="none" stroke="hsl(var(--footer-accent) / 0.35)" strokeWidth={0.9} />
              <circle cx={50} cy={50} r={34} fill="none" stroke="hsl(var(--tty-dim) / 0.45)" strokeWidth={1} strokeDasharray="2 3" />
              {/* 16 compass ticks */}
              {Array.from({ length: 16 }, (_, idx) => {
                const deg = idx * 22.5;
                const major = idx % 4 === 0;
                return (
                  <line
                    key={deg}
                    x1={50}
                    y1={major ? 10 : 12}
                    x2={50}
                    y2={major ? 17 : 15}
                    stroke={major ? "hsl(var(--tty-accent))" : "hsl(var(--tty-dim) / 0.65)"}
                    strokeWidth={major ? 2.2 : 1.1}
                    strokeLinecap="round"
                    transform={`rotate(${deg} 50 50)`}
                  />
                );
              })}
              {/* Needle */}
              <g data-tach-needle transform="rotate(-135 50 50)">
                <path d="M50 18 L55.5 50 L50 53 L44.5 50 Z" fill="hsl(var(--tty-signal))" stroke="hsl(var(--tty-bg))" strokeWidth={0.9} strokeLinejoin="round" />
                <path d="M50 82 L55.5 50 L50 47 L44.5 50 Z" fill="hsl(var(--tty-fg) / 0.85)" stroke="hsl(var(--tty-bg))" strokeWidth={0.9} strokeLinejoin="round" />
              </g>
              <circle cx={50} cy={50} r={4.5} fill="url(#lp-bezel)" stroke="hsl(var(--tty-bg))" strokeWidth={1} />
            </svg>
            <p
              data-tach-label
              data-redline="true"
              className="mt-1.5 font-display text-[13px] tracking-[0.08em] text-tty-dim data-[redline=true]:text-tty-signal"
            >
              log pose
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void copy()}
            aria-label={`Copy email address ${profile.email}`}
            className="btn-rope relative inline-flex min-h-[48px] max-w-full items-center gap-2 rounded-[8px] border border-[hsl(var(--footer-border))] bg-tty-cap/85 px-4 font-sans text-base text-tty-fg shadow-[0_3px_0_hsl(var(--footer-bg-deep))] backdrop-blur-sm transition-colors hover:border-tty-accent active:translate-y-[3px] active:shadow-none"
          >
            {copied ? <Check className="h-4 w-4 shrink-0 text-tty-accent" aria-hidden /> : <Copy className="h-4 w-4 shrink-0 text-tty-accent/80" aria-hidden />}
            <span aria-hidden className="inline-block text-left" style={{ minWidth: `${profile.email.length}ch` }}>
              {copied ? "✓ copied" : typed === null ? profile.email : profile.email.slice(0, typed)}
            </span>
          </button>
          <span role="status" className="sr-only">
            {copied ? "Email copied" : ""}
          </span>
          <CtaLink
            tone="harbour"
            radius={8}
            href={`mailto:${profile.email}`}
            className="btn-rope relative inline-flex min-h-[48px] items-center gap-2 rounded-[8px] px-5 font-display text-[15px] font-normal tracking-[0.04em] hover:opacity-95"
          >
            Send email <span aria-hidden>→</span>
          </CtaLink>
        </div>

        <div className="mt-14 grid gap-8 border-t border-[hsl(var(--footer-border))] pt-10 sm:grid-cols-2 lg:grid-cols-12">
          <nav aria-label="Footer sections" className="lg:col-span-4">
            <p className={col}>Navigate</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-0.5">
              {sections.map((s) => (
                <li key={s.id}>
                  <Link href={`#${s.id}`}>{s.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className={col}>Elsewhere</p>
            <ul className="mt-3 space-y-0.5">
              <li>
                <Link href={profile.github} {...ext}>
                  GitHub
                </Link>
              </li>
              <li>
                <Link href={profile.linkedin} {...ext}>
                  LinkedIn
                </Link>
              </li>
              <li>
                <Link href={profile.resume} download>
                  Résumé (PDF)
                </Link>
              </li>
              <li>
                <Link href={profile.sourceRepo} {...ext}>
                  Source on GitHub
                </Link>
              </li>
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-5">
            <div className="rounded-xl border border-[hsl(var(--footer-border))] bg-tty-cap/55 p-5 shadow-[0_12px_28px_-16px_rgba(0,0,0,0.55)] backdrop-blur-sm">
              <div className="flex items-center justify-between gap-3 border-b border-[hsl(var(--footer-border))] pb-3">
                <p className={col}>Status</p>
                <span
                  className="min-w-[9ch] rounded-md border border-[hsl(var(--footer-border))] bg-[hsl(var(--footer-bg-deep)/0.85)] px-2.5 py-0.5 font-display text-[13px] tracking-[0.04em] text-tty-accent"
                  suppressHydrationWarning
                >
                  NPT {clock ?? "--:--"}
                </span>
              </div>
              <ul className="mt-3.5 space-y-2.5 font-sans text-[15px]">
                <li className="flex items-center gap-2 text-tty-fg">
                  <span aria-hidden className="text-tty-signal">
                    ●
                  </span>
                  <span>{profile.status}</span>
                </li>
                <li className="text-tty-fg/90">Based in {profile.location}</li>
                <StatusLine />
              </ul>
            </div>
          </div>
        </div>

        {/* Sized to its own width (cqi) so "ROHAN DHUNGANA" fits on a single line across viewports */}
        <div className="mt-20 [container-type:inline-size] md:mt-28">
          <p ref={nameRef} className="glyph-name relative select-none whitespace-nowrap font-display text-[clamp(1.75rem,9.2cqi,7.2rem)] uppercase leading-[0.95]">
            <span className="sr-only">{profile.name}</span>
            <span aria-hidden data-name-text className="flex flex-col">
              {rows.map((w) => (
                <span key={w} className="w-fit whitespace-nowrap">
                  {w}
                </span>
              ))}
            </span>
            <canvas aria-hidden className="pointer-events-none absolute inset-x-0 -inset-y-6 h-[calc(100%+3rem)] w-full" />
          </p>
        </div>
      </div>

      {/* Interactive Liquid ASCII ocean + wave-coupled brig */}
      {/* Moonlit sky sits outside the sea's clipping box, so its halo and clouds are never cut off */}
      <div className="relative">
        <MoonSky />
        <LiquidSea />
      </div>

      <div className="border-t border-[hsl(var(--footer-border))] bg-[hsl(var(--footer-bg-deep))]">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-4 py-2 text-[15px] text-tty-dim`}>
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {profile.name}.
          </p>
          <a href="#top" className="link-u inline-flex min-h-[44px] items-center gap-1.5 rounded-md font-display tracking-[0.03em] text-tty-fg hover:text-tty-accent">
            Back to top <ArrowUp className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default SignalFooter;
