import type { ElementType, HTMLAttributes, PointerEvent } from "react";
import { cn } from "@/lib/utils";

interface Props extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
}

const SpotCard = ({ as: Tag = "div", className, onPointerMove, ...props }: Props) => (
  <Tag
    className={cn("card-surface spot", className)}
    onPointerMove={(e: PointerEvent<HTMLElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
      e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      onPointerMove?.(e);
    }}
    {...props}
  />
);

export default SpotCard;
