import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { profile, sections } from "@/data/profile";
import { useMotionEffect } from "@/hooks/use-gsap-motion";
import { useMotionPref } from "@/hooks/use-motion-pref";
import { useNepalClock } from "@/hooks/use-nepal-clock";
import { copyEmail } from "@/lib/copy-email";
import { wrap } from "@/lib/layout";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const statuses = ["building at Nest Nepal", "customizing Omarchy", "exploring developer tools"];
const rows = ["ROHAN", "DHUNGANA"];

const col = "font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-tty-dim";
const link = "link-u inline-flex min-h-[44px] min-w-[44px] items-center rounded-md font-mono text-sm text-tty-fg hover:text-tty-accent md:min-h-[32px]";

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
  const [copied, setCopied] = useState(false);
  const [typed, setTyped] = useState<number | null>(null);
  const copyTimer = useRef(0);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  // The copy key types its own address once when the footer scrolls into view.
  useEffect(() => {
    const el = root.current;
    if (!motion || !el) return;
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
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
    }, { threshold: 0.3 });
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(id);
      setTyped(null);
    };
  }, [motion]);

  // Tachometer, keycap flicker, glow and waves: loaded when the footer is within one viewport.
  useMotionEffect((g, { fine }) => {
    const el = root.current;
    if (!el) return;
    let off = () => {};
    let dead = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      void import("@/effects/footer").then((m) => {
        if (!dead) off = m.initFooter(g, el, fine);
      });
    }, { rootMargin: "100% 0px" });
    io.observe(el);
    return () => {
      dead = true;
      io.disconnect();
      off();
    };
  }, []);

  const copy = async () => {
    if (copied) return;
    await copyEmail(toast);
    setCopied(true);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer ref={root} className="tty relative overflow-x-clip bg-tty-bg text-tty-fg" style={{ backgroundImage: "radial-gradient(60% 40% at 50% 0%, hsl(172 66% 50% / 0.10), transparent), radial-gradient(hsl(216 11% 91% / 0.06) 1px, transparent 1px)", backgroundSize: "100% 100%, 24px 24px" }}>
      <div className={`${wrap} pb-8 pt-16 md:pt-24`}>
        <div className="flex items-end justify-between gap-6">
          <p className="max-w-[18ch] text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
            Got a system that needs to scale? Let's build it.
          </p>
          <div aria-hidden className="hidden shrink-0 text-center md:block [@media(pointer:coarse)]:hidden">
            <svg viewBox="0 0 100 100" className="h-28 w-28">
              <path d="M21.7 78.3 A40 40 0 1 1 78.3 78.3" fill="none" stroke="hsl(var(--tty-cap))" strokeWidth={6} strokeLinecap="round" />
              <path data-tach-arc d="M21.7 78.3 A40 40 0 1 1 78.3 78.3" fill="none" stroke="hsl(var(--tty-accent))" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={0} />
              <line data-tach-needle x1={50} y1={50} x2={50} y2={20} stroke="hsl(var(--tty-signal))" strokeWidth={3} strokeLinecap="round" transform="rotate(135 50 50)" />
              <circle cx={50} cy={50} r={4} fill="hsl(var(--tty-signal))" />
            </svg>
            <p data-tach-label data-redline="true" className="-mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-tty-dim data-[redline=true]:text-tty-signal">
              redline
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void copy()}
            data-magnetic
            data-cursor="copy"
            aria-label={`Copy email address ${profile.email}`}
            className="inline-flex min-h-[48px] max-w-full items-center gap-2 rounded-[8px] border border-tty-dim/60 bg-tty-cap px-4 font-mono text-sm shadow-[0_3px_0_hsl(214_21%_3%)] hover:border-tty-accent active:translate-y-[3px] active:shadow-none"
          >
            {copied ? <Check className="h-4 w-4 shrink-0 text-tty-accent" aria-hidden /> : <Copy className="h-4 w-4 shrink-0" aria-hidden />}
            <span aria-hidden className="inline-block text-left" style={{ minWidth: `${profile.email.length}ch` }}>
              {copied ? "✓ copied" : typed === null ? profile.email : profile.email.slice(0, typed)}
            </span>
          </button>
          <span role="status" className="sr-only">
            {copied ? "Email copied" : ""}
          </span>
          <a
            href={`mailto:${profile.email}`}
            data-magnetic
            className="inline-flex min-h-[48px] items-center gap-2 rounded-[8px] bg-tty-accent px-5 font-medium text-tty-bg hover:opacity-90"
          >
            Send email <span aria-hidden>→</span>
          </a>
        </div>

        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <nav aria-label="Footer sections">
            <p className={col}>Navigate</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-6 sm:block">
              {sections.map((s) => (
                <li key={s.id}>
                  <Link href={`#${s.id}`}>{s.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className={col}>Elsewhere</p>
            <ul className="mt-2">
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
          <div>
            <p className={col}>Status</p>
            <ul className="mt-2 space-y-2 font-mono text-sm">
              <li className="min-w-[9ch]" suppressHydrationWarning>
                NPT {clock ?? "--:--"}
              </li>
              <li>
                <span aria-hidden className="text-tty-signal">
                  ●
                </span>{" "}
                {profile.status}
              </li>
              <li>Based in {profile.location}</li>
              <StatusLine />
            </ul>
          </div>
        </div>

        <p data-wordmark className="mt-16 select-none text-[clamp(3rem,12.5vw,12.5rem)] leading-none md:mt-24">
          <span className="sr-only">{profile.name}</span>
          <span aria-hidden className="wordmark flex flex-col pb-2">
            {rows.map((w) => (
              <span key={w} className="wordmark-row">
                {[...w].map((c, i) => (
                  <span key={i} data-cap className="cap">
                    <span data-glyph className="text-[0.8em]">
                      {c}
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </span>
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-tty-cap pt-6 text-sm text-tty-dim">
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {profile.name}.
          </p>
          <a href="#top" data-wave-trigger className="link-u inline-flex min-h-[44px] items-center gap-1.5 rounded-md text-tty-fg hover:text-tty-accent">
            Back to top <ArrowUp className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default SignalFooter;
