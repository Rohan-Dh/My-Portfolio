import { useEffect, useState } from "react";

const CommandHint = ({ onClick }: { onClick: () => void }) => {
  const [mac, setMac] = useState(false);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open command palette (${mac ? "⌘K" : "Ctrl K"})`}
      className="inline-flex h-11 items-center rounded-md border border-input px-3 font-display text-[14px] tracking-[0.04em] text-muted-foreground hover:border-primary hover:text-foreground"
    >
      {mac ? "⌘K" : "Ctrl K"}
    </button>
  );
};

export default CommandHint;
