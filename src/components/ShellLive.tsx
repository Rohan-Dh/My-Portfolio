import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useTheme } from "next-themes";
import { useMotionPref } from "@/hooks/use-motion-pref";
import { ARGS, COMMANDS, run } from "@/lib/shell-commands";
import { setMotion } from "@/hooks/use-motion-pref";
import { copyEmail } from "@/lib/copy-email";
import { toast } from "@/lib/notifications";
import { applyTerm } from "@/lib/term-colors";
import { profile } from "@/data/profile";
import { navigateTo } from "@/lib/navigation";

interface Line {
  k: "in" | "out" | "ok";
  t: string;
  boot?: boolean;
}

const ShellLive = () => {
  const { setTheme } = useTheme();
  const { motion, fine } = useMotionPref();
  const [lines, setLines] = useState<Line[]>([{ k: "out", t: 'Type "help" to list commands.' }]);
  const [gomu, setGomu] = useState(false);
  const [value, setValue] = useState("");
  const out = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const draft = useRef("");
  const lastTab = useRef("");
  const push = (add: Line[]) => setLines((l) => [...l, ...add].slice(-300));

  const gomuTimer = useRef(0);
  useEffect(() => {
    if (!motion) setGomu(false);
    return () => clearTimeout(gomuTimer.current);
  }, [motion]);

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
    if (a?.type === "goto") navigateTo(a.id);
    if (a?.type === "open") window.open(a.href, "_blank", "noopener,noreferrer");
    if (a?.type === "copy") void copyEmail(toast);
    if (a?.type === "term") applyTerm(a.id);
    if (a?.type === "motion") setMotion(a.on);
    if (a?.type === "theme") setTheme(a.value);
    if (a?.type === "gomu" && motion) {
      setGomu(true);
      clearTimeout(gomuTimer.current);
      gomuTimer.current = window.setTimeout(() => setGomu(false), 1000);
    }
    if (a?.type === "faq") navigateTo("faq");
    if (a?.type === "resume") {
      const link = document.createElement("a");
      link.href = profile.resume;
      link.download = "";
      link.click();
    }
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey) {
      const key = e.key.toLowerCase();
      if (key === "c") {
        e.preventDefault();
        push([{ k: "in", t: `${value}^C` }]);
        setValue(""); cursor.current = -1; draft.current = ""; lastTab.current = "";
        return;
      }
      if (key === "l") { e.preventDefault(); setLines([]); return; }
      const el = e.currentTarget, start = el.selectionStart ?? value.length, end = el.selectionEnd ?? start;
      if (key === "a" || key === "e") {
        e.preventDefault(); const position = key === "a" ? 0 : value.length;
        el.setSelectionRange(position, position); return;
      }
      if (key === "u" || key === "k") {
        e.preventDefault();
        el.setRangeText("", key === "u" ? 0 : start, key === "u" ? end : value.length, "start");
        setValue(el.value);
        lastTab.current = ""; return;
      }
    }
    if (e.key === "Enter") {
      exec(value);
      setValue("");
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const h = history.current;
      if (!h.length || (e.key === "ArrowDown" && cursor.current < 0)) return;
      e.preventDefault();
      if (e.key === "ArrowUp" && cursor.current < 0) draft.current = value;
      cursor.current = e.key === "ArrowUp" ? (cursor.current < 0 ? h.length - 1 : Math.max(0, cursor.current - 1)) : cursor.current + 1;
      if (cursor.current >= h.length) {
        cursor.current = -1;
        setValue(draft.current);
      } else setValue(h[cursor.current]);
    } else if (e.key === "Tab") {
      const v = value.trimStart().toLowerCase();
      // "cd pro" -> "cd projects": complete the argument when the command takes known ones, else the command itself
      const [c0, a0] = v.split(/\s+/, 2);
      const args = Object.prototype.hasOwnProperty.call(ARGS, c0) ? ARGS[c0] : undefined;
      const hits = a0 !== undefined && args ? args.filter((o) => o.startsWith(a0)).map((o) => `${c0} ${o}`) : v ? COMMANDS.filter((c) => c.startsWith(v)) : [];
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
    <div className="terminal-session">
      <div ref={out} className="terminal-viewport" onClick={() => fine && !getSelection()?.toString() && input.current?.focus({ preventScroll: true })}>
      <div
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Terminal output"
        tabIndex={0}
        className={`terminal-scrollback ${gomu ? "gomu-go" : ""}`}
      >
        {lines.map((l, i) => (
          <div key={i} aria-hidden={l.boot || undefined} className="gomu-line whitespace-pre-wrap break-words">
            {l.k === "ok" && (
              <>
                <span className="text-tty-accent">[ ok ]</span>{" "}
              </>
            )}
            {l.k === "in" && <span className="terminal-prompt">[rohan@arch ~]$ </span>}
            <span className={l.k === "in" ? "text-tty-fg" : "text-tty-dim"}>{l.t}</span>
          </div>
        ))}
      </div>
      <div className="shell-row terminal-command-row">
        <span aria-hidden className="terminal-prompt">
          [rohan@arch ~]$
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
          maxLength={2048}
          enterKeyHint="send"
          className="terminal-input"
        />
      </div>
      </div>
    </div>
  );
};

export default ShellLive;
