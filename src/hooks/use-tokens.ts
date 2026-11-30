import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

/** `defaults` must be a module-level constant. Resolved `hsl(...)` strings for CSS tokens (library canvases cannot read var()). Light defaults on the server; re-read after each theme change. */
export function useTokens<K extends string>(defaults: Record<K, string>): Record<K, string> {
  const { resolvedTheme } = useTheme();
  const [v, setV] = useState<Record<K, string>>(defaults);
  useEffect(() => {
    // next-themes toggles the html class in its own effect, which runs after ours: wait a frame.
    const id = requestAnimationFrame(() => {
      const cs = getComputedStyle(document.documentElement);
      const next = {} as Record<K, string>;
      for (const k of Object.keys(defaults) as K[]) {
        const raw = cs.getPropertyValue(`--${k}`).trim();
        next[k] = raw ? `hsl(${raw})` : defaults[k];
      }
      setV(next);
    });
    return () => cancelAnimationFrame(id);
  }, [resolvedTheme, defaults]);
  return v;
}
