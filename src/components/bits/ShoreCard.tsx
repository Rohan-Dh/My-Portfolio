/**
 * Bento slots adapted from Magic UI's Bento Grid (21st.dev).
 * https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/bento-grid.tsx
 * Native pointer tilt takes inspiration from 21st.dev's 3D Card Effect; no Motion dependency.
 *
 * MIT License — Copyright (c) Magic UI
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import { useCallback, useEffect, useRef, type ReactNode, type PointerEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { useMotionPref } from "@/hooks/use-motion-pref";

export default function ShoreCard({ id, title, description, Icon, visual, children, number }: {
  id: string; title: string; description: string; Icon: LucideIcon; visual: ReactNode; children?: ReactNode; number: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const frame = useRef(0);
  const bounds = useRef<DOMRect | null>(null);
  const { motion, fine } = useMotionPref();
  const reset = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    bounds.current = null;
    ["--shore-rx", "--shore-ry", "--shore-gx", "--shore-gy"].forEach((key) => ref.current?.style.removeProperty(key));
  }, []);
  useEffect(() => { if (!motion || !fine) reset(); return reset; }, [motion, fine, reset]);
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!motion || !fine || event.pointerType === "touch") return;
    bounds.current ??= event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.current.left) / bounds.current.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.current.top) / bounds.current.height));
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      ref.current?.style.setProperty("--shore-rx", `${(0.5 - y) * 4}deg`);
      ref.current?.style.setProperty("--shore-ry", `${(x - 0.5) * 4}deg`);
      ref.current?.style.setProperty("--shore-gx", `${x * 100}%`);
      ref.current?.style.setProperty("--shore-gy", `${y * 100}%`);
    });
  };
  return (
    <div className={`shore-cell shore-${id}`} data-reveal="shore" onPointerMove={move} onPointerLeave={reset} onFocusCapture={reset}>
      <article ref={ref} className="shore-card" aria-labelledby={`shore-${id}-h`}>
        <div className="shore-card-top"><span><Icon aria-hidden />Personal log</span><span aria-hidden>{String(number).padStart(2, "0")}</span></div>
        <div className="shore-visual" aria-hidden="true">{visual}</div>
        <div className="shore-card-copy"><h3 id={`shore-${id}-h`}>{title}</h3><p>{description}</p>{children && <div className="shore-actions">{children}</div>}</div>
      </article>
    </div>
  );
}
