import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import Header from "@/components/Header";
import { About, Beyond, Contact, Education, Experience, Footer, Projects, Skills } from "@/components/Sections";
import { useReveal } from "@/hooks/use-reveal";

const CommandPalette = lazy(() => import("@/components/CommandPalette"));

const Page = () => {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const openPalette = useCallback(() => {
    setLoaded(true);
    setOpen(true);
  }, []);
  useReveal();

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
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="mx-auto max-w-[1100px] px-4 sm:px-8 lg:grid lg:grid-cols-[340px_1fr] lg:gap-16 lg:px-12">
        <Header onOpenPalette={openPalette} />
        <div className="lg:py-20">
          <main id="main" tabIndex={-1} className="pt-8 outline-none lg:pt-0">
            <About />
            <Experience />
            <Projects />
            <Skills />
            <Education />
            <Beyond />
            <Contact />
          </main>
          <Footer />
        </div>
      </div>
      {loaded && (
        <Suspense fallback={null}>
          <CommandPalette open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </>
  );
};

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
    <Page />
    <Toaster />
  </ThemeProvider>
);

export default App;
