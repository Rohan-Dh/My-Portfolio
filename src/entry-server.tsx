import { renderToString } from "react-dom/server";
import App from "./App";
import { Waves, ShipG } from "./components/Waves";

// Static art for the prerendered 404 page (same original ship and waves as the app).
export function renderLostAtSea() {
  return renderToString(
    <div className="relative mt-10 h-24 overflow-hidden" aria-hidden>
      <svg viewBox="-12 -14 24 24" className="absolute bottom-5 left-[40%] block w-14 -rotate-6">
        <ShipG />
      </svg>
      <Waves className="absolute inset-x-0 bottom-0 h-14" />
    </div>,
  );
}

export function render() {
  return renderToString(<App />);
}
