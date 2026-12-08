import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { ThemeProvider } from "next-themes";
import ToastHost from "@/components/ToastHost";
import AboutNeofetch from "@/components/AboutNeofetch";
import ErrorBoundary from "@/components/ErrorBoundary";
import Experience from "@/components/Experience";
import Faq from "@/components/Faq";
import Hero from "@/components/Hero";
import KeycapBeyond from "@/components/KeycapBeyond";
import ProjectsExplorer from "@/components/ProjectsExplorer";
import { Contact, Education } from "@/components/Sections";
import SignalFooter from "@/components/SignalFooter";
import SkillsExplorer from "@/components/SkillsExplorer";
import SparkOverlay from "@/components/SparkOverlay";
import ShipLog from "@/components/ShipLog";
import GearSpirit from "@/components/GearSpirit";
import StackLoop from "@/components/StackLoop";
import StatusBar from "@/components/StatusBar";
import { useMotionEffect } from "@/hooks/use-gsap-motion";
import { useReveal } from "@/hooks/use-reveal";
import SkillProvider from "@/components/SkillProvider";

const CommandPalette = lazy(() => import("@/components/CommandPalette"));

const Page = () => {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const openPalette = useCallback(() => {
    setLoaded(true);
    setOpen(true);
  }, []);
  useReveal();

  // Text scramble on links: fine pointers with motion allowed only.
  useMotionEffect((_, { fine }) => {
    if (!fine) return;
    let off = () => {};
    let dead = false;
    void import("@/effects").then((m) => {
      if (!dead) off = m.initEffects();
    }).catch(() => { /* links remain readable */ });
    return () => {
      dead = true;
      off();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        openPalette();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openPalette]);

  return (
    <SkillProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <StatusBar onOpenPalette={openPalette} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <ShipLog />
        <GearSpirit />
        <StackLoop />
        <AboutNeofetch />
        <Experience />
        <ProjectsExplorer />
        <SkillsExplorer />
        <Education />
        <KeycapBeyond />
        <Faq />
        <Contact />
      </main>
      <SignalFooter />
      <SparkOverlay />
      {loaded && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <CommandPalette open={open} onOpenChange={setOpen} />
          </Suspense>
        </ErrorBoundary>
      )}
    </SkillProvider>
  );
};

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
    <Page />
    <ToastHost />
  </ThemeProvider>
);

export default App;
