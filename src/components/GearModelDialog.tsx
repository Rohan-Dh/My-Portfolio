import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import { gearModel } from "@/data/gear-model";
import GearModelCredit from "./GearModelCredit";

/** The bridge iframe owns the SDK and WebGL context; closing destroys both. */
export default function GearModelDialog({ onClose }: { onClose: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    const timer = window.setTimeout(() => setPhase("error"), 50_000);
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow || event.data?.type !== "gear5-viewer") return;
      if (event.data.state === "ready" || event.data.state === "error") { clearTimeout(timer); setPhase(event.data.state); }
    };
    window.addEventListener("message", receive);
    return () => { clearTimeout(timer); window.removeEventListener("message", receive); };
  }, [attempt]);
  useEffect(() => { if (resolvedTheme === "light") onClose(); }, [resolvedTheme, onClose]);
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="gear-model-dialog" onCloseAutoFocus={(event) => event.preventDefault()}>
      <div className="gear-model-dialog-heading"><DialogTitle>Gear 5 · a closer look</DialogTitle><DialogDescription>Drag to turn · pinch or scroll to zoom</DialogDescription></div>
      <div className="gear-model-viewport" data-phase={phase}>
        {phase !== "ready" && <img src={gearModel.poster} alt="" width={660} height={720} draggable={false} />}
        {phase !== "error" && <iframe key={attempt} ref={frame} src={gearModel.viewer} title="Interactive Gear 5 model by Cloud Runner" allow="fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />}
        {phase === "loading" && <p role="status" className="gear-model-notice">Loading Gear 5…</p>}
        {phase === "error" && <div className="gear-model-notice" role="status"><p>3D isn’t available here. The preview is still yours to enjoy.</p><button type="button" onClick={() => { setPhase("loading"); setAttempt((n) => n + 1); }}>Try again</button><a href={gearModel.source} target="_blank" rel="noopener noreferrer">Open on Sketchfab ↗</a></div>}
      </div>
      <GearModelCredit />
    </DialogContent>
  </Dialog>;
}
