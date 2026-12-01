import { useEffect, useState, type CSSProperties } from "react";
import { TERM, applyTerm } from "@/lib/term-colors";

/** The neofetch colour strip: one swatch per terminal colour theme (see lib/term-colors). */

const TermColors = ({ className = "" }: { className?: string }) => {
  const [cur, setCur] = useState<string>("brass");
  useEffect(() => {
    try {
      setCur(JSON.parse(localStorage.getItem("term") ?? "null")?.id ?? "brass");
    } catch {
      /* unreadable storage: default theme */
    }
    const on = (e: Event) => setCur((e as CustomEvent<string>).detail);
    window.addEventListener("term:change", on);
    return () => window.removeEventListener("term:change", on);
  }, []);
  return (
    <div role="radiogroup" aria-label="Terminal colour" className={`flex flex-wrap items-center ${className}`}>
      {TERM.map((t) => (
        <button
          key={t.id}
          type="button"
          role="radio"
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
