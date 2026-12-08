import { useEffect, useRef, useState } from "react";
import { useMotionPref } from "@/hooks/use-motion-pref";

/** Clear, transparent 2D artwork with a separate movement profile for each form. */
export default function LuffyArt({ visible, form = "gear5" }: { visible: boolean; form?: "gear4" | "gear5" }) {
  const boundman = form === "gear4";
  const sources = boundman
    ? "/images/gear4-boundman-400.webp 400w, /images/gear4-boundman-800.webp 800w, /images/gear4-boundman-clear.webp 1448w"
    : "/images/gear5-luffy-400.webp 400w, /images/gear5-luffy-800.webp 800w, /images/gear5-luffy-clear.webp 1371w";
  const art = useRef<HTMLSpanElement>(null);
  const animation = useRef<Animation | null>(null);
  const { motion } = useMotionPref();
  const [laughing, setLaughing] = useState(false);

  useEffect(() => {
    if (!motion || !visible) { animation.current?.cancel(); setLaughing(false); }
    return () => { animation.current?.cancel(); };
  }, [motion, visible]);

  const laugh = () => {
    if (!motion || !art.current) return;
    animation.current?.cancel();
    setLaughing(true);
    animation.current = art.current.animate(boundman ? [
      { transform: "translateY(0) rotate(0) scale(1)" },
      { transform: "translateY(5px) rotate(-1deg) scale(1.06,.91)", offset: .18 },
      { transform: "translateY(-15px) rotate(1.5deg) scale(.97,1.04)", offset: .43 },
      { transform: "translateY(2px) rotate(-1deg) scale(1.025,.975)", offset: .72 },
      { transform: "translateY(0) rotate(0) scale(1)" },
    ] : [
      { transform: "translateY(0) rotate(0) scale(1)" },
      { transform: "translateY(3px) rotate(-3deg) scale(1.035,.965)", offset: .18 },
      { transform: "translateY(-10px) rotate(3deg) scale(.98,1.025)", offset: .42 },
      { transform: "translateY(-4px) rotate(-2deg) scale(1.01,.99)", offset: .66 },
      { transform: "translateY(0) rotate(0) scale(1)" },
    ], { duration: boundman ? 780 : 850, easing: "cubic-bezier(.22,.8,.3,1)" });
    animation.current.onfinish = () => setLaughing(false);
  };

  return <button type="button" className={`gear-spirit-figure ${boundman ? "spirit-four boundman-art" : "spirit-five"} luffy-art`} aria-label={boundman ? "Animate Boundman's bounce" : "Animate Luffy's laugh"} disabled={!motion} data-laughing={boundman ? undefined : laughing} data-bouncing={boundman ? laughing : undefined} onClick={laugh} onDragStartCapture={(event) => event.preventDefault()}>
    <span className="luffy-hover"><span ref={art} className="luffy-laugh"><img src={boundman ? "/images/gear4-boundman-clear.webp" : "/images/gear5-luffy-clear.webp"} srcSet={sources} sizes="(max-width: 767px) min(381px, calc(53.49vw - 25.12px)), 381px" alt={boundman ? "Luffy in Gear 4 Boundman, with an inflated torso, oversized black and crimson fists, short legs and curling shoulder steam." : "Luffy in Gear 5 laughing with his hand over his eyes and both sandals raised."} width={boundman ? 1448 : 1371} height={boundman ? 1086 : 1148} loading="lazy" decoding="async" draggable={false} /></span></span>
  </button>;
}
