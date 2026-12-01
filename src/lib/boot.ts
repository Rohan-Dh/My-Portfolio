import { loadMotionPath } from "@/lib/gsap-lazy";

type BootState = { done: number; total: number; ready: boolean };
declare global {
  interface Window {
    __boot?: BootState;
  }
}

/**
 * While the boot screen is up, warm everything the page will need so nothing loads or stutters after it lifts:
 * web fonts, every image (lazy ones too), GSAP + its plugins, and each lazy chunk this device will actually run.
 * The boot counter in index.html reads `window.__boot` for real progress and lifts on `boot:ready`.
 */
export function warmUp() {
  if (!document.documentElement.classList.contains("booting")) return;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const fonts = ['1em "IM Fell English SC"', '400 1em "IM Fell English"', 'italic 400 1em "IM Fell English"', '400 1em "JetBrains Mono"', '700 1em "JetBrains Mono"'];
  const images = Array.from(document.images).map((img) => {
    img.loading = "eager";
    return img.decode();
  });
  const tasks: Promise<unknown>[] = [
    ...fonts.map((f) => document.fonts.load(f)),
    ...images,
    import("@/effects"),
    import("@/effects/footer"),
    import("@/effects/glyph-name"),
    import("@/components/CommandPalette"),
    import("@/components/ShellLive"),
    import("@/components/StackWheel"),
    import("@/lib/ascii"),
    // pointer-only extras: never run on touch, so not worth the bytes there
    // Desktop-only: GSAP setup (every scroll effect at once) and the pointer extras. On phones that main-thread work would
    // land in the first seconds of a slow CPU, so GSAP keeps loading on first scroll there.
    ...(fine ? [loadMotionPath(), import("@/effects/sand"), import("@/components/bits/StarBorder"), import("@/components/bits/ClickSpark")] : []),
  ];
  const state: BootState = (window.__boot = { done: 0, total: tasks.length, ready: false });
  for (const t of tasks)
    void t
      .catch(() => {}) // a failed extra must never keep the boot screen up
      .finally(() => {
        if (++state.done < state.total) return;
        state.ready = true;
        dispatchEvent(new Event("boot:ready"));
      });
}
