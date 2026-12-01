import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

const cache = new Map<string, string>();

/** `defaults` must be a module-level constant. Resolved `hsl(...)` strings for CSS tokens (library canvases cannot read var()). Light defaults on the server; re-read after each theme change. */
export function useTokens<K extends string>(defaults: Record<K, string>): Record<K, string> {
  const { resolvedTheme } = useTheme();
  const [v, setV] = useState<Record<K, string>>(defaults);
  const first = useRef(true);
  useEffect(() => {
    if (!resolvedTheme) return; // next-themes resolves after mount
    const read = () => {
      let cs: CSSStyleDeclaration | undefined; // the first getComputedStyle read forces a style recalc, so results are shared per theme
      const next = {} as Record<K, string>;
      for (const k of Object.keys(defaults) as K[]) {
        const key = `${resolvedTheme}|${k}`;
        let raw = cache.get(key);
        if (raw === undefined) {
          cs ??= getComputedStyle(document.documentElement);
          raw = cs.getPropertyValue(`--${k}`).trim();
          cache.set(key, raw);
        }
        next[k] = raw ? `hsl(${raw})` : defaults[k];
      }
      setV(next);
    };
    // The first read waits for idle (it would force a style recalc right after hydration). Theme changes wait a frame,
    // because next-themes toggles the html class in its own effect, which runs after ours.
    if (first.current && "requestIdleCallback" in window) {
      first.current = false;
      const id = requestIdleCallback(read, { timeout: 1500 });
      return () => cancelIdleCallback(id);
    }
    first.current = false;
    const id = requestAnimationFrame(read);
    return () => cancelAnimationFrame(id);
  }, [resolvedTheme, defaults]);
  return v;
}
