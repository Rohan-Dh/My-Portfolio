import { useEffect, type DependencyList } from "react";
import { loadGsap } from "@/lib/gsap-lazy";
import { useMotionPref } from "./use-motion-pref";
import { whenNavigationSettled } from "@/lib/navigation";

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
    loadGsap().then(async (g) => {
      await whenNavigationSettled();
      if (dead) return;
      const mm = g.gsap.matchMedia();
      // Reduced motion is already handled by useMotionPref (OS setting + toggle), so only pointer conditions here.
      mm.add({ fine: "(hover: hover) and (pointer: fine)", coarse: "(pointer: coarse)" }, (ctx) => {
        const { fine, coarse } = ctx.conditions as Record<string, boolean>;
        return setup(g, { fine, coarse });
      });
      revert = () => mm.revert();
    }).catch(() => {
      /* animation is an enhancement: the static page stays as is */
    });
    return () => {
      dead = true;
      revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motion, ...deps]);
}
