import { useEffect, useState } from "react";
import { useMotionPref } from "./use-motion-pref";

let idle: Promise<void> | undefined;
/** Resolves once after window load + an idle callback, so enhancements never compete with LCP. */
const afterIdle = () =>
  (idle ??= new Promise<void>((resolve) => {
    const go = () => ("requestIdleCallback" in window ? requestIdleCallback(() => resolve()) : setTimeout(resolve, 200));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
  }));

type Nav = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
const strongDevice = () => {
  const n = navigator as Nav;
  return !n.connection?.saveData && (n.hardwareConcurrency ?? 8) >= 4 && (n.deviceMemory ?? 8) >= 4;
};

/** ui: pointer/visual extras (fine pointer, motion on, after idle). webgl: ui plus a capable, non-saving device. False on the server. */
export function useEnhance() {
  const { motion, fine } = useMotionPref();
  const [ready, setReady] = useState(false);
  const [capable, setCapable] = useState(false);
  useEffect(() => {
    let dead = false;
    void afterIdle().then(() => {
      if (dead) return;
      setCapable(strongDevice());
      setReady(true);
    });
    return () => {
      dead = true;
    };
  }, []);
  const ui = ready && motion && fine;
  return { ui, webgl: ui && capable };
}
