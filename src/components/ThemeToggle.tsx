import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

// Both icons are always rendered and switched by CSS, so server and client markup match.
const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label="Toggle light/dark theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="group inline-flex gap-1.5 px-2 h-11 min-w-11 items-center justify-center rounded-md border border-input text-foreground hover:border-primary"
    >
      <span className="gear-mode-badge gear-mode-four" aria-hidden="true">04</span>
      <span className="gear-mode-badge gear-mode-five" aria-hidden="true">05</span>
      <Sun className="h-4 w-4 transition-transform duration-150 group-hover:rotate-[20deg] dark:hidden" aria-hidden />
      <Moon className="hidden h-4 w-4 transition-transform duration-150 group-hover:rotate-[20deg] dark:block" aria-hidden />
    </button>
  );
};

export default ThemeToggle;
