import { useTheme } from "next-themes";
import { Download, Github, Laptop, Linkedin, Mail, Moon, SquareTerminal, Sun, Hash } from "lucide-react";
import { toast } from "@/lib/notifications";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { profile, sections } from "@/data/profile";
import { copyEmail } from "@/lib/copy-email";
import { navigateTo } from "@/lib/navigation";

const CommandPalette = ({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) => {
  const { setTheme } = useTheme();
  const run = (fn: () => void) => () => {
    onOpenChange(false);
    fn();
  };
  const go = (id: string) => run(() => requestAnimationFrame(() => navigateTo(id)));
  const ext = (href: string) => run(() => window.open(href, "_blank", "noopener,noreferrer"));
  const grp = "[&_[cmdk-group-heading]]:font-display [&_[cmdk-group-heading]]:text-[13px] [&_[cmdk-group-heading]]:font-normal [&_[cmdk-group-heading]]:tracking-[0.05em]";

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <DialogTitle className="sr-only">Command palette</DialogTitle>
      <DialogDescription className="sr-only">Jump to a section, change theme or open a link.</DialogDescription>
      <CommandInput aria-label="Search commands" placeholder="Type a command…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Go to" className={grp}>
          {sections.map((s) => (
            <CommandItem key={s.id} onSelect={go(s.id)}>
              <Hash className="mr-2" aria-hidden /> {s.label}
            </CommandItem>
          ))}
          <CommandItem onSelect={go("shell")}>
            <SquareTerminal className="mr-2" aria-hidden /> Terminal
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Theme" className={grp}>
          <CommandItem onSelect={run(() => setTheme("light"))}>
            <Sun className="mr-2" aria-hidden /> Light
          </CommandItem>
          <CommandItem onSelect={run(() => setTheme("dark"))}>
            <Moon className="mr-2" aria-hidden /> Dark
          </CommandItem>
          <CommandItem onSelect={run(() => setTheme("system"))}>
            <Laptop className="mr-2" aria-hidden /> System
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Links" className={grp}>
          <CommandItem onSelect={run(() => void copyEmail(toast))}>
            <Mail className="mr-2" aria-hidden /> Copy email
          </CommandItem>
          <CommandItem onSelect={ext(profile.github)}>
            <Github className="mr-2" aria-hidden /> GitHub
          </CommandItem>
          <CommandItem onSelect={ext(profile.linkedin)}>
            <Linkedin className="mr-2" aria-hidden /> LinkedIn
          </CommandItem>
          <CommandItem onSelect={ext(profile.resume)}>
            <Download className="mr-2" aria-hidden /> Download résumé
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};

export default CommandPalette;
