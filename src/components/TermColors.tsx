import { useEffect, useRef, useState, type CSSProperties } from "react";
import { TERM, applyTerm } from "@/lib/term-colors";

/** The neofetch colour strip: one swatch per terminal colour theme (see lib/term-colors). */

const TermColors = ({ className = "" }: { className?: string }) => {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [cur, setCur] = useState<string>("brass");
  useEffect(() => {
    try {
      const id = JSON.parse(localStorage.getItem("term") ?? "null")?.id;
      setCur(TERM.some((term) => term.id === id) ? id : "brass");
    } catch {
      /* unreadable storage: default theme */
    }
    const on = (e: Event) => setCur((e as CustomEvent<string>).detail);
    window.addEventListener("term:change", on);
    return () => window.removeEventListener("term:change", on);
  }, []);
  return (
    <div role="radiogroup" aria-label="Terminal colour" className={`flex flex-wrap items-center ${className}`}>
      {TERM.map((t, i) => (
        <button
          key={t.id}
          type="button"
          ref={(el) => { buttons.current[i] = el; }}
          role="radio"
          tabIndex={cur === t.id ? 0 : -1}
          onKeyDown={(event) => {
            const next = event.key === "Home" ? 0 : event.key === "End" ? TERM.length - 1
              : ["ArrowRight", "ArrowDown"].includes(event.key) ? (i + 1) % TERM.length
              : ["ArrowLeft", "ArrowUp"].includes(event.key) ? (i + TERM.length - 1) % TERM.length : -1;
            if (next < 0) return;
            event.preventDefault();
            applyTerm(TERM[next].id);
            buttons.current[next]?.focus();
          }}
          aria-checked={cur === t.id}
          aria-label={`${t.label} terminal colour`}
          title={t.label}
          className="term-swatch"
          style={{ "--d": t.d, "--l": t.l } as CSSProperties}
          onClick={() => applyTerm(t.id)}
        >
          <span />
        </button>
      ))}
    </div>
  );
};

export default TermColors;
