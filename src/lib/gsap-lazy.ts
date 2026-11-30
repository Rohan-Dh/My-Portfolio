// GSAP is loaded on demand so it never sits in the initial bundle.
type Core = { gsap: typeof import("gsap").gsap; ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger };

let core: Promise<Core> | undefined;

// Wait for window load plus an idle slot so GSAP never competes with first paint or hydration.
const afterIdle = () =>
  new Promise<void>((res) => {
    const go = () => ("requestIdleCallback" in window ? requestIdleCallback(() => res(), { timeout: 2000 }) : setTimeout(res, 200));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
  });

export function loadGsap(): Promise<Core> {
  core ??= (async () => {
    await afterIdle();
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
    gsap.registerPlugin(ScrollTrigger);
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    // A content-visibility section that renders for the first time can change its height: re-measure the triggers once.
    let t = 0;
    const onState = (e: Event) => {
      if ((e as Event & { skipped?: boolean }).skipped) return;
      clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 100);
    };
    document.querySelectorAll(".cv").forEach((el) => el.addEventListener("contentvisibilityautostatechange", onState));
    return { gsap, ScrollTrigger };
  })().catch((e) => {
    core = undefined; // a failed chunk can be retried
    throw e;
  });
  return core;
}

export async function loadMotionPath(): Promise<Core> {
  const c = await loadGsap();
  const { MotionPathPlugin } = await import("gsap/MotionPathPlugin");
  c.gsap.registerPlugin(MotionPathPlugin);
  return c;
}
