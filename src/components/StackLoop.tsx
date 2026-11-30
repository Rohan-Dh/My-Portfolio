import { lazy, Suspense } from "react";
import { stackMarquee } from "@/data/profile";
import { useEnhance } from "@/hooks/use-enhance";

const LogoLoop = lazy(() => import("./bits/LogoLoop"));
const logos = stackMarquee.map((name) => ({ node: <span className="font-mono text-sm">{name}</span> }));

const Rail = () => (
  <ul
    tabIndex={0}
    aria-label="Core stack"
    className="flex h-full snap-x items-center gap-8 overflow-x-auto px-4 font-mono text-sm md:justify-center md:px-8"
  >
    {stackMarquee.map((t) => (
      <li key={t} className="shrink-0 snap-start whitespace-nowrap">
        {t}
      </li>
    ))}
  </ul>
);

/** Static scroll rail on the server, without JS, with reduced motion and on touch; a wave-layout loop on desktop after idle. Same fixed height either way. */
const StackLoop = () => {
  const { ui } = useEnhance();
  return (
    <div className="h-20 border-b border-border md:h-24">
      {ui ? (
        <Suspense fallback={<Rail />}>
          <LogoLoop logos={logos} layout="wave" bend={0.35} speed={60} gap={40} fadeOut intro={false} draggable={false} labels="none" ariaLabel="Core stack" className="h-full" />
        </Suspense>
      ) : (
        <Rail />
      )}
    </div>
  );
};

export default StackLoop;
