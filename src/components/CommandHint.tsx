import { useEffect, useState } from "react";

const CommandHint = ({ onClick }: { onClick: () => void }) => {
  const [mac, setMac] = useState(false);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open command palette"
      className="inline-flex h-11 items-center rounded-md border border-border px-3 font-mono text-[12px] text-muted-foreground hover:border-primary/60 hover:text-foreground"
    >
      {mac ? "⌘K" : "Ctrl K"}
    </button>
  );
};

export default CommandHint;
