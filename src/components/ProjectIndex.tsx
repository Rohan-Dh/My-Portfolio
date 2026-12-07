import { useRef, useState } from "react";
import { Github } from "lucide-react";
import { otherProjects } from "@/data/profile";
import { useMotionEffect } from "@/hooks/use-gsap-motion";
import { otherId } from "@/lib/skill-evidence";
import { useMotionPref } from "@/hooks/use-motion-pref";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

// "Other projects" index. On fine pointers a stack card follows the cursor (or pins beside the focused row).
const ProjectIndex = () => {
  const list = useRef<HTMLUListElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const { motion, fine } = useMotionPref();
  const card_on = motion && fine;

  useMotionEffect(({ gsap }, { fine }) => {
    const ul = list.current;
    const c = card.current;
    if (!fine || !ul || !c) return;
    ul.classList.add("project-index-ready");
    const qx = gsap.quickTo(c, "x", { duration: 0.25, ease: "power3.out" });
    const qy = gsap.quickTo(c, "y", { duration: 0.25, ease: "power3.out" });
    const idx = (t: EventTarget | null) => {
      const li = (t as Element | null)?.closest("li[data-i]");
      return li ? Number(li.getAttribute("data-i")) : null;
    };
    const move = (e: PointerEvent) => {
      qx(e.clientX + 16);
      qy(e.clientY + 16);
    };
    const over = (e: PointerEvent) => {
      const i = idx(e.target);
      if (i !== null) setActive(i);
    };
    const out = (e: PointerEvent) => !ul.contains(e.relatedTarget as Node) && setActive(null);
    const focusin = (e: FocusEvent) => {
      const li = (e.target as Element).closest("li[data-i]");
      if (!li || !(e.target as Element).matches(":focus-visible")) return;
      const r = li.getBoundingClientRect();
      qx(Math.max(8, r.right - 304));
      qy(r.bottom + 8);
      setActive(Number(li.getAttribute("data-i")));
    };
    const focusout = () => setActive(null);
    ul.addEventListener("pointermove", move, { passive: true });
    ul.addEventListener("pointerover", over);
    ul.addEventListener("pointerout", out);
    ul.addEventListener("focusin", focusin);
    ul.addEventListener("focusout", focusout);
    return () => {
      ul.classList.remove("project-index-ready");
      ul.removeEventListener("pointermove", move);
      ul.removeEventListener("pointerover", over);
      ul.removeEventListener("pointerout", out);
      ul.removeEventListener("focusin", focusin);
      ul.removeEventListener("focusout", focusout);
      setActive(null);
    };
  }, []);

  const p = active === null ? null : otherProjects[active];
  return (
    <>
      <h3 className="mono-label mb-3 mt-14">Other projects</h3>
      <ul ref={list} className="rows divide-y divide-border rounded-[10px] border border-border bg-card">
        {otherProjects.map((o, i) => (
          <li
            key={o.title}
            data-i={i}
            id={otherId(i)}
            data-reveal
            className="row flex flex-col gap-1 p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
          >
            <div className="max-w-[65ch]">
              <p className="font-display text-lg font-normal tracking-[0.02em]">
                {o.title} {o.badge && <span className="chip ml-1 border-primary-strong text-foreground">{o.badge}</span>}
              </p>
              <p className="idx-desc text-[15px] text-muted-foreground">{o.description}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-x-4">
              {o.links.map((l) => (
                <a key={l.href} href={l.href} {...ext} className="link-icon" aria-label={`${o.title}: ${l.label} (opens in new tab)`}>
                  <Github className="h-4 w-4" aria-hidden /> {l.label}
                </a>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {card_on && (
      <div
        ref={card}
        aria-hidden
        data-on={p !== null}
        className="pointer-events-none fixed left-0 top-0 z-[55] w-72 rounded-[10px] border border-border bg-card p-4 text-[15px] shadow-lg transition-[clip-path] duration-300 [clip-path:inset(0_100%_0_0)] data-[on=true]:[clip-path:inset(0)] block"
      >
        {p && (
          <>
            <p className="font-display text-lg font-normal tracking-[0.02em]">
              {p.title}
              {p.badge ? ` (${p.badge})` : ""}
            </p>
            <p className="mt-2 text-muted-foreground">{p.description}</p>
          </>
        )}
      </div>
      )}
    </>
  );
};

export default ProjectIndex;
