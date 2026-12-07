# Section transition research

Reviewed 7 December 2026. Reference: [Surendra Upreti's portfolio](https://www.surendraupreti.com.np/).

## What the reference does

Browser inspection and its publicly served client bundles show GSAP / ScrollTrigger, Lenis, a masked hero entrance, layered movement tied to scrolling, a horizontally advancing journey, drawn milestone lines, and pinned work transitions. The journey uses a nested page scroller. These are observations of the deployed website, rather than access to its source repository.

The useful design principle is that movement explains the content: a journey advances along a route, while a project reveal opens a new scene. The implementation here uses original nautical artwork and individual section treatments, keeping the portfolio's native scrolling and existing content.

## Free libraries and platforms

| Source | Useful for | Availability and choice |
| --- | --- | --- |
| [GSAP + ScrollTrigger](https://gsap.com/pricing/) | Scroll-linked drawing, sequenced entrances, responsive timelines | GSAP currently offers its library and plugins free. Already installed here; selected for the chapter progress drawing. |
| [Motion](https://motion.dev/) and its [scroll guide](https://motion.dev/docs/react-scroll-animations) | React layout transitions, springs, viewport entrances | Core library is free and open source; Motion+ is a separate offering. An alternative to GSAP, unnecessary as another dependency here. |
| [React Bits](https://reactbits.dev/) | Text effects, component interactions, decorative backgrounds | Components can be used in websites under its [MIT + Commons Clause license](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md). Its Pro collection is separate. The portfolio already uses selected React Bits effects. |
| [21st.dev community](https://21st.dev/community/components) | Discovering component patterns and live examples | Free account access has limits; each component has its own author, source, and license. The Skills beam adaptation was selected here earlier. |
| [Codrops: SVG mask transitions](https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/) | Learning mask geometry, scene composition, and scroll choreography | Free tutorial with linked demo/code. This informed the masking technique; the portfolio's artwork and implementation are original. |
| [Anime.js](https://animejs.com/) | SVG drawing, staggering, timelines, scroll observers | The engine is [MIT licensed](https://github.com/juliangarnier/anime/blob/master/LICENSE.md). Another viable engine, not needed alongside existing GSAP. |

## Applied design

| Section | Transition | Why it fits |
| --- | --- | --- |
| About | Sideways manifest reveal and a drawn document mark | Introduces the profile as a ship's manifest. |
| Experience | Lateral milestone entrances and a drawn voyage route | Extends the existing timeline's route progression. |
| Projects | Vertical map reveal inside each card and a folded-map mark | Reveals each project as a discovery without moving its anchor. |
| Skills | Network chart settles into position; category cards enter from alternating sides | Reinforces the connected engine-room layout and animated beams. |
| Education | Logbook unfolds into view; a stepped route is drawn | Matches the existing training log and milestones. |
| Beyond code | Gentle alternating card angles and a drawn sail | Gives the shore-leave section a lighter rhythm. |
| FAQ | Staggered columns with a brief signal halo | Matches questions and responses without animating open answers. |
| Contact | Copy and form arrive from opposite sides; an anchor draws | Finishes the journey at the port of call. |
| Footer | Harbour invitation rises into view | Connects the closing invitation to the existing sea and ship. |

Chapter marks and their route lines follow scroll progress between 92% and 36% of the viewport with 0.35 seconds of smoothing. Content entrances use existing viewport observers, rearm outside a buffered viewport, and retain visible focus. Only local content and decorative marks animate; section geometry and anchor positions stay fixed. All content remains in prerendered HTML, and motion-off / reduced-motion visitors get the final static presentation. No new dependencies, remote assets, or copied reference artwork are required.

## Implementation references

- `src/components/SectionTransition.tsx`: original chapter SVGs and deferred GSAP progress.
- `src/components/section-transitions.css`: section profiles and mask treatments.
- `src/hooks/use-reveal.ts`: repeatable viewport entrances with an exit buffer.
- `src/components/Section.tsx`: common chapter boundary and semantic section container.
- `tests/portfolio.spec.ts`: scroll progress, mask completion, navigation, keyboard, reduced motion, no-JS, and theme accessibility coverage.
