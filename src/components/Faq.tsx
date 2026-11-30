import { useEffect, useRef } from "react";
import { SITE_URL, faq } from "@/data/profile";
import Section from "./Section";

// One source: the same faq array drives the visible <details> and the FAQPage JSON-LD.
const jsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/#faq`,
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
}).replace(/</g, "\\u003c");

const Faq = () => {
  const first = useRef<HTMLDetailsElement>(null);

  // First row opens on desktop after hydration only, so the prerendered heights stay stable.
  useEffect(() => {
    if (matchMedia("(min-width: 1024px)").matches && first.current) first.current.open = true;
  }, []);

  return (
    <Section id="faq" n="07" title="Most Frequently Asked">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div data-reveal className="window mx-auto max-w-[900px]">
        <div className="window-bar" aria-hidden>
          <i />
          <i />
          <i />
          <span className="ml-2">man rohan</span>
        </div>
        <div className="divide-y divide-border">
          {faq.map((f, i) => (
            <details key={f.q} ref={i === 0 ? first : undefined} className="faq-item">
              <summary className="flex min-h-[56px] cursor-pointer items-center gap-4 px-4 py-3 hover:bg-muted md:px-6">
                <span aria-hidden className="font-mono text-[12px] text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 font-medium">{f.q}</span>
                <span aria-hidden className="plus font-mono text-xl text-primary-strong">
                  +
                </span>
              </summary>
              <p className="max-w-[68ch] px-4 pb-5 pl-4 text-muted-foreground md:pl-[4.25rem] md:pr-6">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
};

export default Faq;
