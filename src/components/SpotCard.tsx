import { useEffect, useRef, type ElementType, type HTMLAttributes, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

interface Props extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
}

// Spotlight follows the pointer via CSS vars. The rect is cached on enter and re-read only after a scroll.
const SpotCard = ({ as: Tag = "div", className, onPointerMove, onPointerEnter, ...props }: Props) => {
  const rect = useRef<DOMRect | null>(null);
  const raf = useRef(0);

  useEffect(() => {
    const stale = () => (rect.current = null);
    window.addEventListener("scroll", stale, { passive: true });
    return () => {
      window.removeEventListener("scroll", stale);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <Tag
      className={cn("spot", className)}
      onPointerEnter={(e: PointerEvent<HTMLElement>) => {
        rect.current = e.currentTarget.getBoundingClientRect();
        onPointerEnter?.(e);
      }}
      onPointerMove={(e: PointerEvent<HTMLElement>) => {
        const el = e.currentTarget;
        rect.current ??= el.getBoundingClientRect();
        const r = rect.current;
        const { clientX, clientY } = e;
        if (!raf.current)
          raf.current = requestAnimationFrame(() => {
            raf.current = 0;
            el.style.setProperty("--mx", `${clientX - r.left}px`);
            el.style.setProperty("--my", `${clientY - r.top}px`);
          });
        onPointerMove?.(e);
      }}
      {...props}
    />
  );
};

export default SpotCard;
