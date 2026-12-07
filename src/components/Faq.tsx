import { SITE_URL, faq } from "@/data/profile";
import Section from "./Section";
import { serializeJsonLd } from "@/lib/seo";

// One source: the same faq array drives the visible <details> and the FAQPage JSON-LD.
const jsonLd = serializeJsonLd({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/#faq`,
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

const half = Math.ceil(faq.length / 2);

const Faq = () => {
  return (
    <Section id="faq" title="Most Frequently Asked" eyebrow="Questions from the crew">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {[faq.slice(0, half), faq.slice(half)].map((items, col) => (
          <div key={col} data-reveal="signal" className="window">
            <div className="window-bar" aria-hidden>
              <i />
              <i />
              <i />
              <span className="ml-2">captain's scrolls</span>
            </div>
            <div className="divide-y divide-border">
              {items.map((f, j) => (
                <details key={f.q} className="faq-item">
                  <summary className="flex min-h-[56px] cursor-pointer items-center gap-4 px-4 py-3 hover:bg-muted md:px-6">
                    <span aria-hidden className="font-display text-[15px] text-muted-foreground">
                      {String(col * half + j + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 font-display text-[1.15rem] font-normal leading-snug tracking-[0.01em]">{f.q}</span>
                    <span aria-hidden className="plus font-display text-2xl text-primary-strong">
                      +
                    </span>
                  </summary>
                  <p className="max-w-[68ch] px-4 pb-5 pl-4 text-muted-foreground md:pl-[4.25rem] md:pr-6">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
};

export default Faq;
