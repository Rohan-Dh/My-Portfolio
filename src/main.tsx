import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const root = document.getElementById("root")!;
// The build prerenders the page; in `vite dev` the root is empty and we render from scratch.
if (root.firstElementChild) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);

// Disable content-visibility before any in-page navigation (native #links, palette, buttons) so scroll targets are exact.
const showAll = () => {
  document.documentElement.classList.add("cv-off");
  document.documentElement.classList.remove("jump-instant");
};
for (const ev of ["pointerdown", "keydown", "hashchange"]) window.addEventListener(ev, showAll, { once: true, capture: true });

// Boot screen up: preload fonts, images and lazy chunks behind it (see lib/boot).
void import("@/lib/boot").then((m) => m.warmUp());
