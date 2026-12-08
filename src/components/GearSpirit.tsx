import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { useMotionPref } from "@/hooks/use-motion-pref";
import LuffyArt from "./LuffyArt";

export default function GearSpirit() {
  const root = useRef<HTMLElement>(null);
  const { motion } = useMotionPref();
  const { resolvedTheme } = useTheme();
  const [running, setRunning] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el || !motion) { setRunning(false); return; }
    const observer = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [motion]);
  return <aside ref={root} className="gear-spirit" data-running={running} aria-label="One Piece inspired theme artwork">
    <div className="gear-spirit-inner">
      <div className="gear-spirit-copy">
        <span className="gear-chapter"><i />A different kind of energy</span>
        <p className="spirit-five-copy">A little more<br /><em>freedom.</em></p>
        <p className="spirit-four-copy">A little more<br /><em>impact.</em></p>
        <div className="gear-spirit-caption"><span className="spirit-five-copy">05 / Liberation</span><span className="spirit-four-copy">04 / Boundman</span><span className="spirit-four-copy">Tap for a little chaos</span></div>
      </div>
      <div className="gear-spirit-stage"><LuffyArt visible={running && resolvedTheme === "dark"} /><LuffyArt form="gear4" visible={running && resolvedTheme === "light"} /></div>
    </div>
  </aside>;
}
