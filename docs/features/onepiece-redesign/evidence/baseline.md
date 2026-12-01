# Baseline (HEAD c4a31c2, before redesign)
Initial JS gzip (entry index-DGNQYuaz.js; no modulepreloads): 89,794 B (87.7 KB). Total JS gzip (all chunks): 169,621 B.
Lazy: CommandPalette 17.5 KB, ScrollTrigger 18.3 KB, MotionPath 9.5 KB, ShellLive 3.1 KB, vendor chunk index-BqEcbG5D 27.9 KB (gsap core, lazy).
CSS gzip 17.97 KB.
Lighthouse mobile: perf 78, a11y 100, BP 100, SEO 100; LCP 2.2 s, CLS 0.002, TBT 870 ms
Lighthouse desktop: perf 100, a11y 100, BP 100, SEO 100; LCP 0.5 s, CLS 0.012, TBT 0 ms
Note: mobile perf 78 is already below the spec's >=90 target at baseline (TBT-driven, headless on this machine).

# After (final build)
Initial JS gzip: 88,959 B (baseline 89,794; -0.8 KB). Total JS gzip all chunks: 198,061 B (baseline 169,621; +28.4 KB, all lazy).
New lazy chunks (gzip): SeaWaves 6.3 KB, LogoLoop 8.7 KB, StarBorder 4.8 KB, ClickSpark 3.4 KB = 23.2 KB (each <= 40 KB, sum <= 120 KB).
CommandPalette lazy chunk grew 17.5 -> 24.1 KB (bundler regrouped shared modules; still lazy).
CSS gzip 19.75 KB (baseline 17.97).
Lighthouse mobile (3 runs): perf 77 / 77 / 80, a11y 100, BP 100, SEO 100; LCP 1.6 / 1.6 / 1.2 s, CLS 0.002-0.003, TBT 1060 / 1050 / 890 ms (baseline 78, TBT 870 ms: same within noise; spec's >=90 not met, pre-existing).
Lighthouse desktop: perf 100, a11y 100, BP 100, SEO 100; LCP 0.5 s, CLS 0.013, TBT 20 ms.
Playwright self-check (390/1280/360, light+dark): console clean, no horizontal scroll, desktop WebGL: 1 context, canvas width 1920 = ceil(1280*1.5), 0 draw calls off-screen, resumes on return; reduced-motion / motion-off / touch: 0 getContext('webgl*') calls; theme toggle updates tokens; click spark canvas appears and `#projects` link still navigates.
