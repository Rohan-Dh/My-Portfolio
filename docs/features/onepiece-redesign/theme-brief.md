# Portfolio — "Grand Line" theme (One Piece inspired) — branch `onepiece`

> Historical redesign record. Current architecture, supported tooling, performance behavior, and verification commands are documented in the root README. Component names and QA statuses below describe the original redesign.

Repo /home/dh_rohan/Work/My-Portfolio, branch `onepiece` (from `redesign` @ 609e76d). Owner is a One Piece (Japanese anime) fan and
wants the ENTIRE site themed around it. `redesign` stays untouched; this is a separate variant.

## Hard rules (unchanged from spec-v2.md + new)
- ORIGINAL art only: hand-drawn inline SVG / CSS / canvas. NO official One Piece artwork, logo or logo-lookalike lettering, character
  likenesses or names-as-imagery, screenshots, downloaded GIFs/images, and NO Straw Hat Jolly Roger (skull + straw hat). A straw hat on
  its own, ships, compasses, maps, waves, bounty posters, rope, barrels, gulls are generic pirate/adventure motifs: OK.
- Words that nod to the show are fine in decorative eyebrows/microcopy (Grand Line, Log Pose, bounty, crew/nakama, set sail,
  "captain's log", Den Den Mushi-style "transponder" call) — never in a way that claims facts about Rohan beyond profile.ts.
- ALL content facts stay exactly as in src/data/profile.ts (experience bullets, projects, skills, FAQ text, education). Content rule:
  "multi-tenant SMS platform" exactly once, "bulk-SMS" never, no phone, no employer URL shortener, no invented metrics.
- SEO intact: one h1 "Rohan Dhungana"; h2 per section keeps its real word (About, Experience, Projects, Skills, Education, Beyond code,
  "Most Frequently Asked", Contact) — theme goes in the eyebrow label / subtitle, not instead of it. Meta/OG/JSON-LD unchanged (no anime
  words). Prerendered HTML readable without JS. FAQPage JSON-LD == visible FAQ.
- A11y: WCAG AA contrast in BOTH themes (decorative textures behind text included), focus-visible, keyboard, ≥44px touch targets,
  no horizontal scroll at 360px. Reduced motion / motion-off toggle: every new animation static. Nothing hover-only.
- Perf: no new heavy deps. At most ONE new display font (OFL, e.g. "Pirata One" or "IM Fell English SC" via the existing Google Fonts
  link, display=swap, used only for h1/h2/eyebrows, with a metric-matched fallback; body stays Geist, mono stays JetBrains Mono).
  No raster images except the existing portrait. LCP/CLS must not regress (hero h1 visible from first paint, no layout shift).

## Visual direction
- Light theme = "Sea chart": aged parchment background (subtle paper grain via CSS gradients/SVG noise, faint map grid + rhumb lines),
  sepia-ink text, ocean-blue primary, straw-hat red accent, gold for highlights.
- Dark theme = "Night voyage": deep navy sea, lantern-gold accent, red accent, faint star field / moonlit wave texture.
- Implement via the existing CSS token system (src/index.css :root / .dark) so every component inherits it; then theme the pieces below.

## Section-by-section
1. Status bar: scroll-progress line becomes a rope/sea line with a tiny ship sailing along it; section dots become little island/
   compass markers; keep NPT clock, Ctrl K, motion toggle, theme toggle (sun ↔ moon/lantern).
2. Hero: eyebrow "rohan@arch:~$ whoami" can stay (he's a Linux user) or become "Captain's log · Bhaktapur, Nepal". Portrait framed as an
   original WANTED poster (parchment card, "WANTED", name, "Backend Developer", "BOUNTY: one merged PR at a time", "ONLINE OR OFFLINE")
   — keep the ASCII decode lens working inside it, keep the real <img> (alt, srcset, width/height). Waves animating along the hero
   bottom. Role cycler, pitch, chips, CTAs unchanged in content; CTA buttons styled like rope-bordered/plank buttons.
3. Terminal (ShellPane): styled as a ship's log / transponder; keep all commands; `wanted` already exists; add easter eggs `gomu`
   (terminal output stretches like rubber, motion-safe) and `set-sail` (prints a short voyage route of his experience from profile.ts).
4. About: neofetch block as a ship's manifest; stats unchanged.
5. Experience: RouteTimeline becomes a voyage chart — dashed sea route, each role an island marker that lights up (gold) as the route
   reaches it (keep the existing "turn on one by one" behavior). Request-flow diagram: same stages/text, recolored; packet = tiny ship.
6. Projects: cards as treasure-map scrolls / chests; filter chips = map pins; featured badge "Treasure".
7. Skills: groups as "Arsenal" / crew roles in the eyebrow; chips as small rope-tied tags.
8. Education: eyebrow "Training arc".
9. Beyond code: keep GrandLine One Piece card as the hero of this section.
10. FAQ: eyebrow "Questions from the crew"; details/summary styled like rolled scrolls; keep h2 "Most Frequently Asked".
11. Contact/footer: headline "Looking for a crew member? Let's set sail." (CTA copy only); tachometer → Log Pose compass whose needle
    swings to point at the CTA as the footer scrolls in (pivot on centre: use svgOrigin); keycap wordmark recolored as wooden/brass
    keys; footer bottom = animated sea with the ship sailing off.
12. 404 page: "Lost at sea" with link home (noindex stays).

## Acceptance (owner will review visually, QA via Playwright)
- Every section visibly themed in light AND dark; screenshots at 390, 1280, 1920.
- All spec-v2 AC-1..AC-18 still pass (content, SEO, JSON-LD, a11y, reduced motion, touch, keyboard).
- `npm run build` + `npx tsc --noEmit` pass; no console errors; no horizontal scroll at 360.
