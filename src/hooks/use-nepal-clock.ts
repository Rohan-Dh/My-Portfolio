import { useEffect, useState } from "react";

// Nepal is UTC+5:45 all year (no DST), so plain arithmetic replaces a costly Intl.DateTimeFormat construction on every tick.
const NPT_OFFSET_MS = (5 * 60 + 45) * 60000;
const fmt = () => {
  const d = new Date(Date.now() + NPT_OFFSET_MS);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
};

/** "HH:MM" in Nepal time, or null until mounted (so server and first client render match). */
export function useNepalClock() {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setT(fmt());
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return t;
}
