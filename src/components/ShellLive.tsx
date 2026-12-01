import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useTheme } from "next-themes";
import { useMotionPref } from "@/hooks/use-motion-pref";
import { ARGS, COMMANDS, run } from "@/lib/shell-commands";
import { setMotion } from "@/hooks/use-motion-pref";
import { copyEmail } from "@/lib/copy-email";
import { toast } from "sonner";
import { applyTerm } from "@/lib/term-colors";
import { profile } from "@/data/profile";

interface Line {
  k: "in" | "out" | "ok";
  t: string;
  boot?: boolean;
}

const CHIPS = ["help", "whoami", "ls", "experience", "projects", "skills", "stack", "contact", "resume", "color", "faq", "neofetch"];

const ShellLive = () => {
  const { setTheme, resolvedTheme } = useTheme();
  const { motion, fine } = useMotionPref();
  const [lines, setLines] = useState<Line[]>([]);
  const [gomu, setGomu] = useState(false);
  const [value, setValue] = useState("");
  const out = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const lastTab = useRef("");
  const push = (add: Line[]) => setLines((l) => [...l, ...add].slice(-300));

  // Boot log, once: 120ms per line with motion, instant otherwise.
  useEffect(() => {
    const boot: Line[] = [
      { k: "ok", boot: true, t: "loading profile.ts" },
      { k: "ok", boot: true, t: "mounting /experience" },
      { k: "ok", boot: true, t: "starting redis + bullmq queues" },
      { k: "ok", boot: true, t: "connecting postgresql" },
      { k: "ok", boot: true, t: `theme: ${resolvedTheme === "dark" ? "dark" : "light"}` },
      { k: "out", boot: true, t: 'Welcome. Type "help" or tap a command below.' },
    ];
    if (!motion) return setLines(boot);
    let n = 0;
    const id = setInterval(() => {
      setLines(boot.slice(0, ++n));
      if (n >= boot.length) clearInterval(id);
    }, 120);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (out.current) out.current.scrollTop = out.current.scrollHeight;
  }, [lines]);

  const exec = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    history.current = [...history.current, cmd].slice(-50);
    cursor.current = -1;
    const res = run(cmd);
    const a = res.action;
    if (a?.type === "clear") return setLines([]);
    const lines = a?.type === "history" ? history.current.map((h, i) => `${String(i + 1).padStart(3)}  ${h}`) : res.lines;
    push([{ k: "in", t: cmd }, ...lines.map((t) => ({ k: "out" as const, t }))]);
    if (a?.type === "goto") {
      if (a.id === "top") window.scrollTo({ top: 0 });
      else document.getElementById(a.id)?.scrollIntoView();
    }
    if (a?.type === "open") window.open(a.href, "_blank", "noopener,noreferrer");
    if (a?.type === "copy") void copyEmail(toast);
    if (a?.type === "term") applyTerm(a.id);
    if (a?.type === "motion") setMotion(a.on);
    if (a?.type === "theme") setTheme(a.value);
    if (a?.type === "gomu") {
      setGomu(true);
      window.setTimeout(() => setGomu(false), 1000);
    }
    if (a?.type === "faq") document.getElementById("faq")?.scrollIntoView();
    if (a?.type === "resume") {
      const link = document.createElement("a");
      link.href = profile.resume;
      link.download = "";
      link.click();
    }
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      exec(value);
      setValue("");
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const h = history.current;
      if (!h.length || (e.key === "ArrowDown" && cursor.current < 0)) return;
      e.preventDefault();
      cursor.current = e.key === "ArrowUp" ? (cursor.current < 0 ? h.length - 1 : Math.max(0, cursor.current - 1)) : cursor.current + 1;
      if (cursor.current >= h.length) {
        cursor.current = -1;
        setValue("");
      } else setValue(h[cursor.current]);
    } else if (e.key === "Tab") {
      const v = value.trimStart().toLowerCase();
      // "cd pro" -> "cd projects": complete the argument when the command takes known ones, else the command itself
      const [c0, a0] = v.split(/\s+/, 2);
      const hits = a0 !== undefined && ARGS[c0] ? ARGS[c0].filter((o) => o.startsWith(a0)).map((o) => `${c0} ${o}`) : v ? COMMANDS.filter((c) => c.startsWith(v)) : [];
      if (!hits.length || (hits.length === 1 && hits[0] === v)) return; // nothing to complete: let focus move on
      if (hits.length === 1) {
        e.preventDefault();
        setValue(hits[0] + (ARGS[hits[0]] ? " " : ""));
      } else if (lastTab.current !== v) {
        e.preventDefault(); // first Tab lists matches; a second Tab on the same input moves focus on
        lastTab.current = v;
        push([{ k: "out", t: hits.join("  ") }]);
      }
    } else if (e.key === "Escape") {
      e.currentTarget.blur();
    }
  };

  return (
    <div className="flex h-full flex-col font-mono text-sm leading-[1.65] md:text-[15px]">
      <div
        ref={out}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Terminal output"
        tabIndex={0}
        onClick={() => fine && !getSelection()?.toString() && input.current?.focus({ preventScroll: true })}
        className={`min-h-0 flex-1 overflow-y-auto px-4 pt-3 ${gomu ? "gomu-go" : ""}`}
      >
        {lines.map((l, i) => (
          <div key={i} aria-hidden={l.boot || undefined} className="gomu-line whitespace-pre-wrap break-words">
            {l.k === "ok" && (
              <>
                <span className="text-tty-accent">[ ok ]</span>{" "}
              </>
            )}
            {l.k === "in" && <span className="text-tty-accent">rohan@arch:~$ </span>}
            <span className={l.k === "in" ? "text-tty-fg" : "text-tty-dim"}>{l.t}</span>
          </div>
        ))}
      </div>
      <div className="shell-row flex items-center gap-2 px-4 py-1">
        <span aria-hidden className="shrink-0 text-tty-accent">
          rohan@arch:~$
        </span>
        <label htmlFor="shell-input" className="sr-only">
          Terminal command
        </label>
        <input
          ref={input}
          id="shell-input"
          value={value}
          onChange={(e) => {
            lastTab.current = "";
            setValue(e.target.value);
          }}
          onKeyDown={onKey}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="send"
          className="min-h-[44px] min-w-0 flex-1 bg-transparent text-base text-tty-fg outline-none placeholder:text-tty-dim md:min-h-[32px] md:text-sm"
        />
      </div>
      <div role="group" aria-label="Command shortcuts" className="flex gap-1.5 overflow-x-auto px-4 pb-3 pt-1">
        {CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => exec(c)}
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-[6px] border border-tty-dim/50 px-3 text-[12px] text-tty-fg hover:border-tty-accent hover:text-tty-accent md:min-h-[28px] md:px-2"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ShellLive;
