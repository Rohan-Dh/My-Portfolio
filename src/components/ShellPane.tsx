import { Suspense, lazy, useEffect, useRef, useState } from "react";
import ErrorBoundary from "./ErrorBoundary";
import { COMMANDS } from "@/lib/shell-names";
import { profile } from "@/data/profile";

const ShellLive = lazy(() => import("./ShellLive"));

// What search engines, no-JS visitors and the first paint see. Same height as the live pane, so no layout shift.
const StaticShell = () => (
  <figure aria-label="Terminal output" className="h-full overflow-auto p-4 font-mono text-[13px] leading-[1.6] md:text-sm">
    <pre className="whitespace-pre-wrap break-words">
      <span className="text-tty-accent">rohan@arch:~$</span> whoami{"\n"}
      {`${profile.name}, ${profile.title} at Nest Nepal (NestSMS) since Feb 2026.\n${profile.location}. ${profile.status}.\n`}
      <span className="text-tty-accent">rohan@arch:~$</span> help{"\n"}
      {`Commands: ${COMMANDS.join(", ")}`}
    </pre>
  </figure>
);

const ShellPane = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  // Load the terminal chunk when the pane is within one viewport, or on first interaction.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLive(true), { rootMargin: "100% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      id="shell"
      data-cursor="type"
      onPointerDown={() => setLive(true)}
      onFocusCapture={() => setLive(true)}
      className="window tty-win tty -mx-4 rounded-none border-x-0 md:mx-0 md:rounded-[10px] md:border-x"
    >
      <div className="window-bar">
        <i aria-hidden />
        <i aria-hidden />
        <i aria-hidden />
        <span className="ml-2">ship's log · rohan@arch: ~</span>
      </div>
      <div className="h-[280px] md:h-80">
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
