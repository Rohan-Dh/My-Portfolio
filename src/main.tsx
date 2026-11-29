import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const root = document.getElementById("root")!;
// The build prerenders the page; in `vite dev` the root is empty and we render from scratch.
if (root.firstElementChild) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
