// GSAP is loaded on demand so it never sits in the initial bundle.
type Core = { gsap: typeof import("gsap").gsap; ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger };

let core: Promise<Core> | undefined;

// Desktop boot screen up: load and set up GSAP behind it (see lib/boot). Phones keep the scroll-triggered load.
const warmBoot = () => document.documentElement.classList.contains("booting") && matchMedia("(hover: hover) and (pointer: fine)").matches;

// Wait for window load plus an idle slot so GSAP never competes with first paint or hydration.
const afterIdle = () =>
  new Promise<void>((res) => {
    const go = () => ("requestIdleCallback" in window ? requestIdleCallback(() => res(), { timeout: 2000 }) : setTimeout(res, 200));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
  });

// Every GSAP effect lives below the first screen. Wait until the visitor scrolls, or the About section is about to
// come into view, so the chunk and its setup never compete with the first screen. Without both, nothing is animated and
// the prerendered page is already in its final state.
const nearEffects = () =>
  new Promise<void>((res) => {
    const about = document.getElementById("about");
    // Behind the boot screen there is nothing to compete with: load now so effects are ready when it lifts.
    if (!about || !("IntersectionObserver" in window) || warmBoot()) return res();
    const done = () => {
      io.disconnect();
      removeEventListener("scroll", done);
      res();
    };
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && done(), { rootMargin: "0px 0px 25% 0px" });
    io.observe(about);
    addEventListener("scroll", done, { once: true, passive: true });
  });

export function loadGsap(): Promise<Core> {
  core ??= (async () => {
    // Behind the boot screen nothing competes with first paint, so skip the idle wait and load straight away.
    if (!warmBoot()) await afterIdle();
    await nearEffects();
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
