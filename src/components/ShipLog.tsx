import { wrap } from "@/lib/layout";
import ShellPane from "./ShellPane";

/** "Below deck": the interactive ship's-log terminal, its own section between the hero and the stack. */
const ShipLog = () => (
  <section aria-label="Ship's log terminal" className="log-band wave-edge pb-16 pt-10 md:pb-20">
    <div className={wrap}>
      <p className="mono-label mb-4 text-muted-foreground" aria-hidden>
        Below deck · ship's log
      </p>
      <ShellPane />
    </div>
  </section>
);

export default ShipLog;
