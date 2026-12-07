# CLAUDE.md — Rohan Dhungana portfolio

Single-page, prerendered personal portfolio at https://www.rohandhungana.com.np (GitHub Pages, `public/CNAME` must stay).

## Stack
Vite 7 + React 18 + TypeScript + Tailwind 3 + shadcn/ui (`components.json`, registry `@react-bits` → reactbits.dev),
next-themes (light/dark, localStorage `theme`), cmdk palette, GSAP 3 lazy-loaded (`src/lib/gsap-lazy.ts`,
`useMotionEffect` in `src/hooks/use-gsap-motion.ts`). Prerender: `src/entry-server.tsx` + `scripts/prerender.mjs`
inject HTML into `<!--app-outlet-->` and write `dist/404.html` (noindex). Client uses `hydrateRoot`.

## Commands (npm)
```bash
npm run dev            # vite dev server
npm run build          # vite build + prerender (dist/index.html, dist/404.html)
npx vite preview --port 4174 --strictPort --host 127.0.0.1
npx tsc --noEmit -p tsconfig.app.json
npm run lint           # zero errors and warnings
npm test               # Playwright desktop/mobile regression tests
npm run check          # lint + production build + browser tests
npm run deploy         # gh-pages -d dist — ONLY when the owner asks
```

## Layout
- Current architecture and verification: `README.md`; npm lockfile is authoritative, Node 22.12+ / 24+. Historical redesign docs may name replaced components.
- All copy/facts: `src/data/profile.ts` (single source; FAQ array feeds both UI and FAQPage JSON-LD).
- Sections: `src/components/*` (Hero, ShellPane/ShellLive terminal, AboutNeofetch, RouteTimeline/Experience,
  RequestFlow, ProjectsExplorer, SkillsExplorer, Sections.tsx (Education, Contact), KeycapBeyond, Faq, SignalFooter,
  StatusBar, CommandPalette). Effects: `src/effects/*`. Tokens: `src/index.css` (:root / .dark).
- Branches: `redesign` (v2 "Signal Path"), `onepiece` (One Piece "Grand Line" theme). Never push unless asked.

## Rules
- Content: only facts from profile.ts. "multi-tenant SMS platform" exactly once, never "bulk-SMS", no phone number,
  no employer URL-shortener project, no invented metrics. Meta/OG/JSON-LD stay professional (no anime words).
- SEO: one h1 "Rohan Dhungana"; one h2 per section with its real word; all content in prerendered HTML without JS;
  FAQPage JSON-LD text == visible FAQ.
- One Piece theme: ORIGINAL art only (SVG/CSS). No official artwork, logo lettering, characters, Straw Hat Jolly Roger,
  or downloaded images/GIFs.
- Motion: preserve the owner's nautical opening (3s, readable word sequence, dismiss on interaction, skip deep links and reduced motion). It must never wait for assets or warm up chunks. Replay heading, divider, and content entrances on section changes; rearm only fully offscreen elements and keep focused content visible. No whole-section scroll transforms. Only explicit in-page navigation may materialize content-visibility sections for the visit. Preserve static fallbacks and defer optional features until needed.
- A11y/perf: WCAG AA both themes, keyboard + visible focus, ≥44px touch targets, no horizontal scroll at 360px,
  everything static under `prefers-reduced-motion` and `html.motion-off`; heavy/WebGL pieces lazy-loaded;
  no LCP/CLS regression; no `window`/`document` during render (prerender/hydration safe).
- GSAP gotchas: rotate SVG with `svgOrigin`, tween SVG stroke-dashoffset via `attr`.
- Section choreography: original chapter SVGs in `SectionTransition.tsx`; local entrance profiles in `section-transitions.css`. Keep each section's motif distinct, draw decorative progress with deferred GSAP, and preserve anchor geometry. Research: `docs/features/section-transitions/research.md`.
