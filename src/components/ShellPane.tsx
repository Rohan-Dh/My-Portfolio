import { Suspense, lazy, useEffect, useRef, useState } from "react";
import ErrorBoundary from "./ErrorBoundary";
import { COMMANDS } from "@/lib/shell-names";
import { profile } from "@/data/profile";
import { Terminal } from "lucide-react";
import "./ShellPane.css";

const ShellLive = lazy(() => import("./ShellLive"));

// What search engines, no-JS visitors and the first paint see. Same height as the live pane, so no layout shift.
const StaticShell = () => (
  <figure aria-label="Terminal output" className="terminal-static">
    <pre className="whitespace-pre-wrap break-words">
      <span className="terminal-prompt">[rohan@arch ~]$</span> whoami{"\n"}
      {`${profile.name}, ${profile.title} at ${profile.company} (${profile.product}) since ${profile.joined}.\n${profile.location}. ${profile.status}.\n`}
      <span className="terminal-prompt">[rohan@arch ~]$</span> help{"\n"}
      {`Commands: ${COMMANDS.join(", ")}`}
    </pre>
  </figure>
);

const ShellPane = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [interacting, setInteracting] = useState(false);

  // Hovering must not trap page scroll. Only an intentional click or keyboard focus
  // gives scroll control to the terminal, until focus/click moves outside or Escape.
  useEffect(() => {
    if (!interacting) return;
    const outside = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setInteracting(false);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setInteracting(false);
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && ref.current?.contains(focused)) focused.blur();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [interacting]);

  // Load the terminal chunk when the pane is within 100px of the viewport, or on first interaction.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLive(true), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      id="shell"
      data-interacting={interacting}
      onPointerDown={() => setLive(true)}
      onClick={() => setInteracting(true)}
      onFocusCapture={() => { setLive(true); setInteracting(true); }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
      }}
      className="linux-terminal tty-win tty"
    >
      <div className="terminal-titlebar">
        <Terminal aria-hidden="true" />
        <span>rohan@arch: ~</span>
        <span className="terminal-shell-label" aria-hidden="true">terminal</span>
      </div>
      <div className="terminal-body">
        {live ? (
          <ErrorBoundary fallback={<StaticShell />}>
            <Suspense fallback={<StaticShell />}>
              <ShellLive />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <StaticShell />
        )}
      </div>
    </div>
  );
};

export default ShellPane;
