import { sections } from "@/data/profile";
import { useMotionEffect } from "@/hooks/use-gsap-motion";
import { useNearViewport } from "@/hooks/use-near-viewport";
import "./section-transitions.css";

// Original nautical chapter marks. Each path shares the same drawing coordinates.
const chapters: Record<string, { label: string; path: string }> = {
  about: { label: "Manifest", path: "M18 8H42V48H18ZM24 18H36M24 25H36M24 32H33M24 39H30M42 18H49V48H42" },
  experience: { label: "Voyage", path: "M8 42C28 42 14 28 30 28S28 12 48 12M7 37L12 42L7 47M43 7L48 12L43 17" },
  projects: { label: "Discoveries", path: "M7 14L22 8L38 15L53 9V44L38 50L22 43L7 49ZM22 8V43M38 15V50M27 25L33 31M33 25L27 31" },
  skills: { label: "Engine room", path: "M27 23L12 12M33 23L48 12M27 33L12 46M33 33L48 46M10 8H15V14H10ZM45 8H50V14H45ZM8 43H14V49H8ZM46 43H52V49H46ZM23 21H37V35H23Z" },
  education: { label: "Training", path: "M8 45H20V34H31V23H43V12H53M8 10H29V23H8ZM29 10H50V23H43M29 10V23M8 45V51H53" },
  beyond: { label: "Shore leave", path: "M30 7V39M27 12L12 33H27ZM33 15L47 33H33ZM8 40H52L44 49H17ZM7 54Q13 50 19 54T31 54T43 54T55 54" },
  faq: { label: "Crew signals", path: "M26 25Q30 20 34 25Q38 30 30 33V36M30 41V42M19 19Q10 29 19 40M41 19Q50 29 41 40M12 12Q-2 29 12 47M48 12Q62 29 48 47" },
  contact: { label: "Port of call", path: "M25 10A5 5 0 1 0 35 10A5 5 0 1 0 25 10M30 15V46M19 23H41M12 33C12 50 48 50 48 33M8 37L12 32L17 36M43 36L48 32L52 37" },
};

export default function SectionTransition({ id }: { id: string }) {
  const { ref, near } = useNearViewport<HTMLDivElement>("200px");
  const chapter = chapters[id];
  const index = sections.findIndex((section) => section.id === id);
  useMotionEffect(({ gsap }) => {
    const el = ref.current;
    if (!near || !el) return;
    gsap.fromTo(el, { "--chapter-progress": 0 }, {
      "--chapter-progress": 1,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top 92%", end: "top 36%", scrub: 0.35, invalidateOnRefresh: true },
    });
  }, [near]);
  if (!chapter) return <div data-reveal="wipe" className="wipe mb-8" aria-hidden />;
  return (
    <div ref={ref} className="chapter-cue" data-reveal="chapter" aria-hidden="true">
      <span className="chapter-number">{String(index + 1).padStart(2, "0")}</span>
      <span className="chapter-track"><span /><i /></span>
      <span className="chapter-label">{chapter.label}</span>
      <svg viewBox="0 0 60 60" className="chapter-mark" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="30" cy="30" r="28" className="chapter-bezel" />
        <path d={chapter.path} className="chapter-mark-shadow" />
        <path d={chapter.path} pathLength="1" className="chapter-mark-trace" />
      </svg>
    </div>
  );
}
