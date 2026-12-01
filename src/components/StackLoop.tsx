import { lazy, Suspense, useEffect, useState } from "react";
import { stackMarquee } from "@/data/profile";
import { useMotionPref } from "@/hooks/use-motion-pref";
import { wrap } from "@/lib/layout";

const StackWheel = lazy(() => import("./StackWheel"));

const Rail = () => (
  <ul aria-label="Core stack" className="flex h-full flex-wrap content-center items-center justify-center gap-x-8 gap-y-3 px-4 font-display text-base tracking-[0.04em] text-muted-foreground">
    {stackMarquee.map((t) => (
      <li key={t} className="whitespace-nowrap">
        {t}
      </li>
    ))}
  </ul>
);

/**
 * "Cargo hold": the core stack, its own section under the ship's log. Server / no JS: the names as text. After load:
 * the stack wheel (the chunk with the brand glyphs is lazy). Same fixed height throughout, so nothing shifts.
 */
const StackLoop = () => {
  const { motion } = useMotionPref(); // turns on its own unless reduced motion / motion-off
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const go = () => setReady(true);
    if (document.readyState === "complete") go();
    else addEventListener("load", go, { once: true });
    return () => removeEventListener("load", go);
  }, []);
  return (
    <section aria-label="Tech stack" className="stack-sea wave-edge relative">
      <div className={`${wrap} relative z-10 flex items-baseline justify-between gap-4 pt-8 md:pt-10`}>
        <p className="mono-label text-muted-foreground" aria-hidden>
          Cargo hold · the stack
        </p>
        <p className="hidden font-display text-[13px] tracking-[0.06em] text-muted-foreground md:block" aria-hidden>
          drag the icons · tap one
        </p>
      </div>
      <div className="wheel-well relative h-[28rem] overflow-hidden md:h-[34rem]">
        {ready ? (
          <>
            <ul aria-label="Core stack" className="sr-only">
              {stackMarquee.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <Suspense fallback={<Rail />}>
              <StackWheel motion={motion} />
            </Suspense>
          </>
        ) : (
          <Rail />
        )}
      </div>
    </section>
  );
};

export default StackLoop;
