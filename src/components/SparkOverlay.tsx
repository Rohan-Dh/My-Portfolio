import { lazy, Suspense, useEffect, useRef } from "react";
import { useEnhance } from "@/hooks/use-enhance";
import type { ClickSparkHandle } from "./bits/ClickSpark";
import ErrorBoundary from "./ErrorBoundary";

const ClickSpark = lazy(() => import("./bits/ClickSpark"));

/** The single pointer effect: gold sparks at the click point. A viewport-fixed, click-through layer, so the page tree is never wrapped or remounted and clicks are never touched. */
const SparkOverlay = () => {
  const { ui } = useEnhance();
  return ui ? <ErrorBoundary fallback={null}><Layer /></ErrorBoundary> : null;
};

const Layer = () => {
  const ref = useRef<ClickSparkHandle>(null);
  useEffect(() => {
    const down = (e: PointerEvent) => e.button === 0 && ref.current?.spark(e.clientX, e.clientY);
    document.addEventListener("pointerdown", down, { passive: true });
    return () => document.removeEventListener("pointerdown", down);
  }, []);
  return (
    <Suspense fallback={null}>
      <ClickSpark
        ref={ref}
        sparkColor="hsl(42 92% 55%)"
        sparkCount={6}
        sparkRadius={26}
        duration={450}
        ring
        shape="line"
        style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 70 }}
      />
    </Suspense>
  );
};

export default SparkOverlay;
