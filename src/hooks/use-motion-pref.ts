import { useSyncExternalStore } from "react";

const reduceQ = "(prefers-reduced-motion: reduce)";
const fineQ = "(hover: hover) and (pointer: fine)";
const EVENT = "motionchange";

function subscribe(cb: () => void) {
  const a = matchMedia(reduceQ);
  const b = matchMedia(fineQ);
  a.addEventListener("change", cb);
  b.addEventListener("change", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    a.removeEventListener("change", cb);
    b.removeEventListener("change", cb);
    window.removeEventListener(EVENT, cb);
  };
}

// Snapshot is a string so useSyncExternalStore sees a stable value: "<motion><fine><system>".
const snapshot = () => {
  const system = matchMedia(reduceQ).matches;
  const off = system || document.documentElement.classList.contains("motion-off");
  return `${off ? 0 : 1}${matchMedia(fineQ).matches ? 1 : 0}${system ? 1 : 0}`;
};

/** motion: animation allowed (OS preference + the on/off toggle). fine: mouse-like pointer. system: OS asks for reduced motion. All false during SSR. */
export function useMotionPref() {
  const s = useSyncExternalStore(subscribe, snapshot, () => "000");
  return { motion: s[0] === "1", fine: s[1] === "1", system: s[2] === "1" };
}

export function setMotion(on: boolean) {
  try {
    localStorage.setItem("motion", on ? "on" : "off");
  } catch {
    /* storage blocked: the class below still applies for this visit */
  }
  document.documentElement.classList.toggle("motion-off", !on);
  window.dispatchEvent(new Event(EVENT));
}
