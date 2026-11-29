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
      className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border text-foreground hover:border-primary/60"
    >
      <Sun className="h-4 w-4 dark:hidden" aria-hidden />
      <Moon className="hidden h-4 w-4 dark:block" aria-hidden />
    </button>
  );
};

export default ThemeToggle;
