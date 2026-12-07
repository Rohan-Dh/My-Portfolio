import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const { render, renderLostAtSea } = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);
const indexPath = path.join(root, "dist/index.html");
const template = readFileSync(indexPath, "utf8");
const marker = "<!--app-outlet-->";
if (!template.includes(marker)) throw new Error("app-outlet marker missing from dist/index.html");
writeFileSync(indexPath, template.replace(marker, render()));

// GitHub Pages serves 404.html for unknown paths: same head/styles/theme script, no app bundle, no homepage SEO tags.
const notFoundBody = `<main class="mx-auto flex min-h-screen max-w-[640px] flex-col justify-center px-6">
      <p class="font-display text-base tracking-[0.04em] text-muted-foreground"><span class="text-primary">Captain's log</span> · off the chart</p>
      <h1 class="mt-4 text-[clamp(2.25rem,5vw+1rem,3.5rem)] font-display font-normal leading-[1.05] tracking-[0.01em]">Page not found</h1>
      <p class="mt-2 font-display text-2xl">Lost at sea</p>
      <p class="mt-4 text-muted-foreground">The page you're looking for doesn't exist or has moved. The Log Pose points back to port.</p>
      <p class="mt-8"><a href="/" class="inline-flex min-h-[44px] items-center rounded-md bg-primary px-5 font-display text-[15px] font-normal tracking-[0.04em] text-primary-foreground hover:opacity-90">Back to home</a></p>
      ${renderLostAtSea()}
    </main>`;
const notFound = template
  .replace(/\s*\/\/ intro-enable:start[\s\S]*?\/\/ intro-enable:end/, "")
  .replace(/\s*<!--intro-style:start-->[\s\S]*?<!--intro-style:end-->/, "")
  .replace(/\s*<!--intro:start-->[\s\S]*?<!--intro:end-->/, "")
  .replace(/<title>[\s\S]*?<\/title>/, "<title>Page not found — Rohan Dhungana</title>")
  .replace(/<meta name="description"[^>]*>/, '<meta name="robots" content="noindex" />')
  .replace(/\s*<link rel="canonical"[^>]*>/, "")
  .replace(/\s*<meta (property="og:|name="twitter:)[^>]*>/g, "")
  .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, "")
  .replace(/\s*<script type="module"[^>]*><\/script>/g, "")
  .replace(/\s*<link rel="modulepreload"[^>]*>/g, "")
  .replace(marker, notFoundBody);
writeFileSync(path.join(root, "dist/404.html"), notFound);
console.log("Prerendered dist/index.html and dist/404.html");
