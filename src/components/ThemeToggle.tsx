import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

// Both icons are always rendered and switched by CSS, so server and client markup match.
const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label="Toggle light/dark theme"
      data-magnetic
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="group inline-flex h-11 w-11 items-center justify-center rounded-md border border-input text-foreground hover:border-primary"
    >
      <Sun className="h-4 w-4 transition-transform duration-150 group-hover:rotate-[20deg] dark:hidden" aria-hidden />
      <Moon className="hidden h-4 w-4 transition-transform duration-150 group-hover:rotate-[20deg] dark:block" aria-hidden />
    </button>
  );
};

export default ThemeToggle;
