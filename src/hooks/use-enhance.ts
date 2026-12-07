import { useEffect, useState, useSyncExternalStore } from "react";
import { useMotionPref } from "./use-motion-pref";

let idle: Promise<void> | undefined;
/** Resolves once after window load + an idle callback, so enhancements never compete with LCP. */
const afterIdle = () =>
  (idle ??= new Promise<void>((resolve) => {
    const go = () => ("requestIdleCallback" in window ? requestIdleCallback(() => resolve(), { timeout: 1500 }) : setTimeout(resolve, 200));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
  }));

const wideQ = "(min-width: 768px)";
const subscribeWide = (cb: () => void) => {
  const m = matchMedia(wideQ);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

type Nav = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
const strongDevice = () => {
  const n = navigator as Nav;
  return !n.connection?.saveData && (n.hardwareConcurrency ?? 8) >= 4 && (n.deviceMemory ?? 8) >= 4;
};

export function useIdleReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let dead = false;
    void afterIdle().then(() => { if (!dead) setReady(true); });
    return () => { dead = true; };
  }, []);
  return ready;
}

/** ui: pointer/visual extras (fine pointer, motion on, >=768px, after idle). rich: ui plus a capable, non-saving device. False on the server. */
export function useEnhance() {
  const { motion, fine } = useMotionPref();
  const wide = useSyncExternalStore(subscribeWide, () => matchMedia(wideQ).matches, () => false);
  const ready = useIdleReady();
  const [capable, setCapable] = useState(false);
  useEffect(() => {
    let dead = false;
    void afterIdle().then(() => {
      if (dead) return;
      setCapable(strongDevice());
    });
    return () => {
      dead = true;
    };
  }, []);
  const ui = ready && capable && motion && fine && wide;
  return { ui, rich: ui && capable };
}
