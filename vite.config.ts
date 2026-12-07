import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { renderMetadata } from "./src/lib/seo";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "127.0.0.1",
    port: 8080,
  },
  preview: { host: "127.0.0.1" },
  plugins: [react(), {
    name: "portfolio-metadata",
    transformIndexHtml: (html) => html.replace("<!--seo-outlet-->", renderMetadata()),
  }],
  base: "/",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
