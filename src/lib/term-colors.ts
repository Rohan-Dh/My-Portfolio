/**
 * Terminal colour themes for every terminal window (.tty-win): the neofetch palette strip picks one. Each theme has a
 * night accent (on the navy terminal) and a day accent (on the paper terminal), both AA on their background. The choice
 * is saved and restored before paint by the inline head script in index.html (key "term": {id, d, l}).
 */
export const TERM = [
  { id: "brass", label: "Brass", d: "42 88% 62%", l: "34 90% 26%" },
  { id: "coral", label: "Coral", d: "8 82% 70%", l: "6 70% 38%" },
  { id: "sea", label: "Sea", d: "192 72% 60%", l: "200 90% 28%" },
  { id: "kelp", label: "Kelp", d: "146 52% 58%", l: "152 70% 24%" },
  { id: "nebula", label: "Nebula", d: "266 85% 78%", l: "266 50% 42%" },
  { id: "ivory", label: "Ivory", d: "40 35% 90%", l: "222 30% 20%" },
] as const;

/** Applies a terminal colour by id (the swatches and the `color` command both use this). */
export const applyTerm = (id: string) => {
  const t = TERM.find((x) => x.id === id);
  if (t) apply(t);
};

function apply(t: (typeof TERM)[number]) {
  const s = document.documentElement.style;
  s.setProperty("--term-d", t.d);
  s.setProperty("--term-l", t.l);
  try {
    localStorage.setItem("term", JSON.stringify({ id: t.id, d: t.d, l: t.l }));
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  window.dispatchEvent(new CustomEvent("term:change", { detail: t.id })); // keeps the swatches in sync with `color`
}

