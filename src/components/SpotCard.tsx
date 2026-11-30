import { useRef, type ElementType, type HTMLAttributes, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

interface Props extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
}

// Spotlight follows the pointer via CSS vars. The rect is read once on enter, not on every move.
const SpotCard = ({ as: Tag = "div", className, onPointerMove, onPointerEnter, ...props }: Props) => {
  const rect = useRef<DOMRect>();
  const raf = useRef(0);
  return (
    <Tag
      className={cn("spot", className)}
      onPointerEnter={(e: PointerEvent<HTMLElement>) => {
        rect.current = e.currentTarget.getBoundingClientRect();
        onPointerEnter?.(e);
      }}
      onPointerMove={(e: PointerEvent<HTMLElement>) => {
        const el = e.currentTarget;
        const r = rect.current;
        const { clientX, clientY } = e;
        if (r && !raf.current)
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
