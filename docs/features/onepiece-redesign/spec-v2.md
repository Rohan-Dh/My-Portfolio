# Portfolio v2 — spec (PM spec, orchestrator-approved; defaults accepted). Recreated after scratchpad loss.

> Historical redesign record. Current architecture, supported tooling, performance behavior, and verification commands are documented in the root README. Component names and QA statuses below describe the original redesign.

Repo /home/dh_rohan/Work/My-Portfolio, branch `redesign` (v1 commit 157e9e9). Single prerendered page at `/`.
Content source: `src/data/profile.ts` ONLY + confirmed facts. Owner rejected v1 as too plain; v2 = creative, animated, interactive,
many professional hover effects, attractive big footer (wordmark + CTA + columns + hover; inspired by surendraupreti.com.np, NOT copied —
that site belongs to a colleague at the same company, so v2 must look clearly different), FAQ for SEO. Design: design-v2.md ("Signal Path").

Confirmed facts: Bhaktapur, Nepal (Nepal Time, UTC+5:45); open to remote work; Backend Developer at Nest Nepal (NestSMS) since Feb 2026;
stack Node.js, Express, TypeScript, NestJS, PostgreSQL, MySQL/MariaDB, Prisma, TypeORM, Redis, BullMQ, Docker, Linux, Django/DRF;
BSc CSIT at New Summit College (ongoing); email rohandhungana2002@gmail.com; GitHub Rohan-Dh; LinkedIn rohan-dhungana; résumé /profResume.pdf.

## Must-have
M1 Hero with intro animation (h1 visible from first paint). M2 Interactive terminal. M3 Request-flow diagram (only experience[0] bullet claims).
M4 Projects explorer (tech filters aria-pressed, expandable detail). M5 Skills explorer (skill → evidence; none → no claim).
M6 Experience + Education scroll animation. M7 FAQ "Most Frequently Asked" + FAQPage JSON-LD. M8 Big footer. M9 Hover effects with focus/tap equivalents.
M10 ⌘K palette kept + FAQ entry. M11 Theme parity, reduced motion, touch, keyboard. M12 SEO.
M13 ASCII "decode" portrait lens: portrait as teal ASCII art (canvas over the real <img>); fine pointer: circular lens follows cursor revealing
the real photo, scanline/glow edge, hint "hover to decode"; touch: lens sweeps once on enter, tap toggles (button + aria-pressed, Enter/Space);
reduced motion: real photo only; real <img> (alt "Portrait of Rohan Dhungana", srcset, width/height) in prerendered HTML; no LCP delay/CLS.
Non-goals: WebGL/three.js, routes/blog/CMS/analytics/backend, invented facts (rates, notice, years count, visa, availability dates, metrics),
phone number, employer URL-shortener project, NestSMS internals beyond published bullets.

### Terminal
Commands: help, whoami, about, experience, projects, skills, stack, education, contact, resume, faq, theme <light|dark|system>, clear;
easter eggs `sudo hire-rohan` (contact details, neutral) and `neofetch`. Output from profile.ts. Chips for touch. ↑/↓ history, Tab completion.
Unknown → "command not found, try help". Labelled input, aria-live output, no Tab trap, no autofocus.

## FAQ (same array → UI + JSON-LD; name/text EXACTLY equal visible text; render JSON-LD inside the app so 404.html never has it;
collapsed answers stay in DOM — native <details>/<summary>)
1. Who is Rohan Dhungana? — Rohan Dhungana is a backend developer based in Bhaktapur, Nepal. Since February 2026 he has been a Backend Developer at Nest Nepal, working on NestSMS with Node.js, Express, TypeScript, PostgreSQL, Redis and BullMQ.
2. Is Rohan open to remote work, and what time zone is he in? — Yes, he is open to remote work. He is based in Bhaktapur, Nepal and works on Nepal Time (UTC+5:45). For a specific role or schedule, email rohandhungana2002@gmail.com.
3. What is his main tech stack? — Node.js, Express, TypeScript and NestJS for APIs; PostgreSQL and MySQL/MariaDB with Prisma or TypeORM; Redis and BullMQ for queues and background jobs; Docker and Linux for deployment. He has also built backends with Django and Django REST Framework.
4. What does he work on at Nest Nepal? — He builds and maintains the NestSMS REST APIs: API keys, permissions and two-factor authentication with tenant isolation; SMS processing and bulk messaging with background workers, webhook delivery and scheduled jobs on Redis and BullMQ; and the data layer on PostgreSQL and MySQL/MariaDB with Prisma.
5. Has he worked on database migrations? — Yes. At Nest Nepal he works on database migrations, including moving the platform from MariaDB to PostgreSQL (the NestSMS v1 to v2 migration).
6. How does he approach authentication and security? — At work he builds API keys, permissions and two-factor authentication with tenant isolation, so one customer never sees another's data. In his own projects he has implemented OAuth 2.0 with PKCE from scratch (RS256-signed JWTs with a JWKS endpoint), and JWT cookie auth with hashed refresh-token rotation in Redis and login lockout.
7. Does he have NestJS experience? — Yes. His Sales Leaderboard API is a NestJS REST API with TypeORM, PostgreSQL, Redis, Docker and Swagger that ranks sales agents on a paginated leaderboard computed in PostgreSQL, with role/permission guards built from custom decorators. He is also building a NestJS + TypeORM API with Google sign-in.
8. Does he work with Python and Django? — Yes. From September 2024 to July 2025 he was a backend contributor to a Django REST Framework backend for a college Education Management Information System, and the top contributor to that repository (69 of 242 commits). He also built MarketStat, a Django inventory and profit-tracking app.
9. What DevOps and Linux experience does he have? — He handles Docker, Linux VPS deployments and production troubleshooting at Nest Nepal, and has worked with Nginx, Apache, DNS (BIND) and SSL/TLS. His daily driver is Omarchy (Arch Linux + Hyprland).
10. Does he do frontend work? — Frontend is a secondary skill: he has worked with React, Next.js and Tailwind CSS, while his focus is backend development.
11. What is his education? — He is pursuing a BSc in Computer Science and Information Technology (CSIT) at New Summit College (January 2023 – ongoing), after completing +2 Science (Computer Science) at Kanchanjunga Secondary School.
12. How can I contact Rohan or get his résumé? — Email rohandhungana2002@gmail.com, or find him on GitHub (Rohan-Dh) and LinkedIn (rohan-dhungana). His résumé can be downloaded from this site at /profResume.pdf.

## CONTENT RULE (owner feedback)
"multi-tenant SMS platform" EXACTLY ONCE in visible content (Nest Nepal experience summary); "bulk-SMS" never; hero pitch about Rohan
("Backend developer building APIs, queues and background workers with Node.js, TypeScript, PostgreSQL, Redis and BullMQ."); everywhere else
"NestSMS"/"at Nest Nepal". Meta/OG/JSON-LD descriptions: role + stack + location + remote, no "multi-tenant"/"bulk-SMS".
(Note: FAQ 4's phrase "bulk messaging" is a skill phrase from the bullets and is allowed; "bulk-SMS" is not.)

## SEO / budgets
All text (FAQ answers, terminal fallback, diagram labels+details, projects, skills, footer links) in dist/index.html, visible without JS.
One h1, h2 per section, h3 items. Stable ids #about #experience #projects #skills #education #beyond #contact + #faq with real href anchors.
knowsAbout += TypeORM, MySQL/MariaDB, Django REST Framework; sitemap lastmod = release date; theme-color = backgrounds.
Mobile: LCP < 2.5 s (LCP element never from opacity 0), CLS < 0.1, TBT < 200 ms; initial JS gzip ≤ ~v1 + 30 KB and < 170 KB; heavy parts lazy.
Lighthouse Perf ≥ 90, SEO ≥ 95, A11y ≥ 95.

## Non-functional
Theme parity via tokens. Reduced motion: nothing auto-plays (typing, marquee, packet, parallax, tilt, magnetic, cursor), static final states.
(hover:none)/(pointer:coarse): no hover-dependent effects, tap equivalents, ≥44px targets, no horizontal scroll at 360px.
Keyboard: all tabbable, visible :focus-visible, Enter/Space, explorers aria-pressed/expanded, diagram stages focusable, skip link.
WCAG AA contrast both themes incl. animated backgrounds/wordmark. Nothing hover-only. Fully readable with JS disabled.

## Acceptance criteria (QA, Playwright on preview)
AC-1 Hero (desktop + 390×844): h1 "Rohan Dhungana", "Backend Developer", "Nest Nepal", "Bhaktapur, Nepal", "Open to remote work", résumé (200), mailto, #projects.
AC-2 No-JS: all experience bullets, project titles, skills, 12 FAQ Q&As, diagram labels+details, footer links visible.
AC-3 Terminal: help lists commands; whoami/projects/skills/contact match profile.ts; `theme dark` toggles html.dark; clear; unknown → not found + help; ↑ recalls; chips = typed.
AC-4 Terminal a11y: Tab in/out (no trap); aria-live.
AC-5 Diagram: animates in view; stage click/Enter shows detail matching an experience[0] bullet; reduced motion static.
AC-6 Projects: "Redis" filter → Sales Leaderboard API (set = stack includes Redis); clear → all; aria-pressed; repo links noopener noreferrer.
AC-7 Skills: BullMQ → Nest Nepal entry; NestJS → Sales Leaderboard API; WebSockets → nothing; keyboard works.
AC-8 FAQ: #faq "Most Frequently Asked", 12 items, open via click and Enter/Space; prerendered answers.
AC-9 JSON-LD: all blocks parse; Person, WebSite, ProfilePage, FAQPage; FAQ text == visible (count equal); 404.html no FAQPage, noindex, no app script.
AC-10 Footer: wordmark, CTA copy-email + mailto, columns (section anchors, GitHub, LinkedIn, résumé, source repo); hover on desktop, focus on Tab; anchors resolve.
AC-11 Touch 390px: nothing hover-only, no custom cursor/tilt, ≥44px, no horizontal scroll.
AC-12 Reduced motion: no running infinite animations after load; all content visible.
AC-13 Themes: all sections render light+dark; axe 0 serious/critical contrast violations.
AC-14 Keyboard sweep: visible focus everywhere; ⌘K/Ctrl+K and "/" open palette incl. FAQ; Esc closes.
AC-15 Performance targets above; initial JS within budget.
AC-16 Regression: anchors; theme persists (localStorage "theme"), no flash; Formspree form with required fields; copy-email toast; canonical/OG/sitemap; 404.html renders.
AC-17 Content rule: visible "multi-tenant" ≤ 1, "bulk-SMS" 0; no phone; no URL_SHORTENER/employer shortener.
AC-18 Portrait lens (M13): fine-pointer lens reveal works; touch tap toggles (aria-pressed); reduced motion = plain photo; real <img> present without JS.

## Reviewer checklist
R1 ≤ 1 animation lib (gsap 3.15.1 + @gsap/react 2.1.2 approved), other deps justified. R2 All copy traceable. R3 No employer shortener, no phone
(grep -rE "\+?977|phone|tel:" src index.html public). R4 FAQ single source. R5 No window/document in render; no hydration mismatch. R6 lint/build/tsc pass.
Also: performance pitfalls (layout thrash in pointer/scroll handlers, setState on pointermove, leaked GSAP contexts/listeners/rAF loops),
security (no dangerouslySetInnerHTML with untrusted data; JSON-LD serialisation safe), dead code, consistency.
