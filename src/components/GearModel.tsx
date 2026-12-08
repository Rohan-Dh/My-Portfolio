import { lazy, Suspense, useRef, useState } from "react";
import { Box } from "lucide-react";
import { gearModel } from "@/data/gear-model";
import ErrorBoundary from "./ErrorBoundary";
import GearModelCredit from "./GearModelCredit";

const GearModelDialog = lazy(() => import("./GearModelDialog"));

/** A local render costs no third-party requests; the interactive model is opt-in. */
export default function GearModel() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true })); };
  return <div className="spirit-five gear-model">
    <div className="gear-model-poster">
      <img src={gearModel.poster} alt="Luffy in Gear 5: white cloud hair and jacket, a violet sash and a ring of steam." width={660} height={720} loading="lazy" decoding="async" draggable={false} />
      <button ref={trigger} type="button" className="gear-model-explore js-only" onClick={() => setOpen(true)} aria-haspopup="dialog"><Box aria-hidden="true" />Explore in 3D</button>
    </div>
    <GearModelCredit />
    {open && <ErrorBoundary fallback={<p role="status" className="gear-model-credit">The viewer couldn’t open. <a href={gearModel.source} target="_blank" rel="noopener noreferrer">View on Sketchfab</a><button type="button" onClick={close}>Close</button></p>}>
      <Suspense fallback={<p role="status" className="gear-model-credit">Opening 3D viewer…</p>}><GearModelDialog onClose={close} /></Suspense>
    </ErrorBoundary>}
  </div>;
}
