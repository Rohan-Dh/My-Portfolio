import { lazy, Suspense, useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useEnhance } from "@/hooks/use-enhance";
import { useTokens } from "@/hooks/use-tokens";

const SeaWaves = lazy(() => import("./bits/SeaWaves"));
const DEFAULTS = { sea: "hsl(205 72% 40%)", "sea-accent": "hsl(42 90% 46%)" };

/** Hero sea: a static line pattern always (server, reduced motion, touch); one WebGL canvas fades in over it after idle on capable desktops. */
const SeaBackdrop = () => {
  const { webgl } = useEnhance();
  const { resolvedTheme } = useTheme();
  const c = useTokens(DEFAULTS);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!webgl) return setShown(false);
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [webgl]);
  const light = resolvedTheme !== "dark";

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="sea-static absolute inset-0" />
      {webgl && (
        <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: shown ? 1 : 0 }}>
          <Suspense fallback={null}>
            <SeaWaves
              lineColor={c.sea}
              accentColor={c["sea-accent"]}
              lightMode={light}
              dpr={1.5}
              clickRipple={false}
              spacing={12}
              amplitude={28}
              speed={0.7}
              opacity={light ? 0.4 : 0.55}
              fade={0.6}
              intro={false}
            />
          </Suspense>
        </div>
      )}
      <div className="hero-scrim absolute inset-0" />
    </div>
  );
};

export default SeaBackdrop;
