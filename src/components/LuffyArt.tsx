import { useEffect, useRef, useState } from "react";
import { useMotionPref } from "@/hooks/use-motion-pref";

/** Clear 2D restoration of the supplied pose; the original remains available for comparison. */
export default function LuffyArt({ visible }: { visible: boolean }) {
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
    animation.current = art.current.animate([
      { transform: "translateY(0) rotate(0) scale(1)" },
      { transform: "translateY(3px) rotate(-3deg) scale(1.035,.965)", offset: .18 },
      { transform: "translateY(-10px) rotate(3deg) scale(.98,1.025)", offset: .42 },
      { transform: "translateY(-4px) rotate(-2deg) scale(1.01,.99)", offset: .66 },
      { transform: "translateY(0) rotate(0) scale(1)" },
    ], { duration: 850, easing: "cubic-bezier(.22,.8,.3,1)" });
    animation.current.onfinish = () => setLaughing(false);
  };

  return <button type="button" className="gear-spirit-figure spirit-five luffy-art" aria-label="Animate Luffy's laugh" disabled={!motion} data-laughing={laughing} onClick={laugh} onDragStartCapture={(event) => event.preventDefault()}>
    <span className="luffy-hover"><span ref={art} className="luffy-laugh"><img src="/images/gear5-luffy-clear.webp" alt="Luffy in Gear 5 laughing with his hand over his eyes and both sandals raised." width={1371} height={1148} loading="lazy" decoding="async" draggable={false} /></span></span>
  </button>;
}
