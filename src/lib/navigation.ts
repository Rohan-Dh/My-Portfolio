export const NAVIGATE_EVENT = "portfolio:navigate";

let navigation = Promise.resolve();
let finishNavigation = () => {};

/** Animation setup and measurements wait until native anchor scrolling has finished. */
export async function whenNavigationSettled() {
  let pending: Promise<void>;
  do { pending = navigation; await pending; } while (pending !== navigation);
}

function beginNavigation(smooth: boolean) {
  finishNavigation();
  if (!smooth) return;
  navigation = new Promise<void>((resolve) => {
    let timer = 0;
    const finish = () => {
      clearTimeout(timer);
      window.removeEventListener("scrollend", finish);
      resolve();
    };
    finishNavigation = finish;
    window.addEventListener("scrollend", finish, { once: true });
    timer = window.setTimeout(finish, 1600);
  });
}

/** Expand deferred sections only for intentional navigation, so smooth-scroll targets cannot move. */
export function navigateTo(id: string, options: { instant?: boolean; replace?: boolean; focus?: boolean } = {}) {
  window.dispatchEvent(new CustomEvent(NAVIGATE_EVENT, { detail: id }));
  const target = document.getElementById(id);
  if (!target || target.hidden) return;
  const html = document.documentElement;
  // Keep the real layout after a jump. Re-enabling placeholders during smooth scrolling moves its destination.
  html.classList.add("cv-off");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || html.classList.contains("motion-off");
  beginNavigation(!options.instant && !reduce);
  target.scrollIntoView({ behavior: options.instant || reduce ? "instant" : "smooth", block: "start" });
  if (!target.matches("a, button, input, textarea, select, [tabindex]")) target.tabIndex = -1;
  if (options.focus !== false) target.focus({ preventScroll: true });
  const hash = `#${encodeURIComponent(id)}`;
  if (location.hash !== hash) history[options.replace ? "replaceState" : "pushState"](null, "", hash);
  html.classList.remove("jump-instant");
}

export function initNavigation() {
  const click = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
    if (!link || link.download || (link.target && link.target !== "_self")) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
    let id: string;
    try { id = decodeURIComponent(url.hash.slice(1)); } catch { return; }
    if (!document.getElementById(id)) return;
    event.preventDefault();
    navigateTo(id);
  };
  const restore = () => {
    if (!location.hash) return;
    try { navigateTo(decodeURIComponent(location.hash.slice(1)), { instant: true, replace: true }); } catch { /* malformed hash */ }
  };
  document.addEventListener("click", click);
  window.addEventListener("hashchange", restore);
  // Correct the initial deep link after fonts settle, without interrupting a visitor who has already interacted.
  const initialHash = location.hash;
  let interacted = false;
  const markInteraction = () => { interacted = true; };
  const inputs = ["pointerdown", "keydown", "wheel"];
  const deepLink = initialHash && initialHash !== "#top";
  if (deepLink) inputs.forEach((event) => window.addEventListener(event, markInteraction, { once: true, passive: true }));
  const loaded = () => void document.fonts.ready.then(() => {
    inputs.forEach((event) => window.removeEventListener(event, markInteraction));
    if (!deepLink || location.hash !== initialHash || interacted) return;
    try { navigateTo(decodeURIComponent(initialHash.slice(1)), { instant: true, replace: true, focus: false }); } catch { /* malformed hash */ }
  });
  if (document.readyState === "complete") loaded();
  else window.addEventListener("load", loaded, { once: true });
}
