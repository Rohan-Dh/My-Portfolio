import { useEffect, type DependencyList } from "react";
import { loadGsap } from "@/lib/gsap-lazy";
import { useMotionPref } from "./use-motion-pref";

type Core = Awaited<ReturnType<typeof loadGsap>>;
type Cond = { fine: boolean; coarse: boolean };

/**
 * Runs `setup` inside gsap.matchMedia once motion is allowed. The matchMedia reverts every tween on cleanup,
 * and the returned teardown (listeners etc.) runs too. Does nothing under reduced motion.
 */
export function useMotionEffect(setup: (g: Core, c: Cond) => void | (() => void), deps: DependencyList) {
  const { motion } = useMotionPref();
  useEffect(() => {
    if (!motion) return;
    let dead = false;
    let revert = () => {};
    void loadGsap().then((g) => {
      if (dead) return;
      const mm = g.gsap.matchMedia();
      mm.add(
        { ok: "(prefers-reduced-motion: no-preference)", fine: "(hover: hover) and (pointer: fine)", coarse: "(pointer: coarse)" },
        (ctx) => {
          const { ok, fine, coarse } = ctx.conditions as Record<string, boolean>;
          if (!ok) return;
          return setup(g, { fine, coarse });
        },
      );
      revert = () => mm.revert();
    });
    return () => {
      dead = true;
      revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motion, ...deps]);
}
