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
      onPointerDown={() => setLive(true)}
      onFocusCapture={() => setLive(true)}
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
