import CompassRose from "./CompassRose";
import RequestFlow from "./RequestFlow";
import RouteTimeline from "./RouteTimeline";
import Section from "./Section";
import { wrap } from "@/lib/layout";

// Chart table with the dashed route, then the NestSMS request flow as a harbour strip on the deck (parchment by day, navy by night).
const Experience = () => (
  <>
    <Section id="experience" title="Experience" eyebrow="Voyage chart">
      <div className="chart-table">
        <CompassRose className="pointer-events-none absolute right-5 top-5 hidden h-28 w-28 text-primary-strong/55 md:block" />
        <RouteTimeline />
      </div>
    </Section>
    <section aria-label="Request flow" className="deck wave-edge pb-14 pt-12 md:pb-[72px]">
      <div className={`${wrap} cv`}>
        <RequestFlow />
      </div>
    </section>
  </>
);

export default Experience;
