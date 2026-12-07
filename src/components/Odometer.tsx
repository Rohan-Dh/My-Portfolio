import { useEffect, useRef, useState } from "react";
import { useMotionPref } from "@/hooks/use-motion-pref";

// Plain number on the server, without JS and under reduced motion. With motion the digits roll once when in view.
const Odometer = ({ value }: { value: string }) => {
  const { motion } = useMotionPref();
  const ref = useRef<HTMLSpanElement>(null);
  const [go, setGo] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!motion || !el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setGo(true);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [motion]);

  if (!motion) return <span ref={ref} className="inline-block min-h-[1.25em] leading-[1.25]">{value}</span>;
  return (
    <span ref={ref} className="inline-block min-h-[1.25em] leading-[1.25]">
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex">
        {[...value].map((c, i) =>
          /\d/.test(c) ? (
            <span key={i} className="inline-block h-[1.25em] overflow-hidden leading-[1.25]">
              <span
                className="block transition-transform duration-1000"
                style={{ transform: go ? `translateY(-${Number(c) * 10}%)` : "none", transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)" }}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <span key={d} className="block h-[1.25em]">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          ) : (
            <span key={i} className="leading-[1.25]">
              {c}
            </span>
          ),
        )}
      </span>
    </span>
  );
};

export default Odometer;
