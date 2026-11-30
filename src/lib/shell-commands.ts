import { aboutIntro, education, experience, extras, faq, otherProjects, profile, projects, skills, stackMarquee } from "@/data/profile";
import { neofetchLines, neofetchLogo } from "./neofetch";
import { COMMANDS } from "./shell-names";

export type Action = { type: "clear" } | { type: "resume" } | { type: "faq" } | { type: "theme"; value: string } | { type: "gomu" };
export interface Result {
  lines: string[];
  action?: Action;
}

export { COMMANDS };

const helpText: Record<string, string> = {
  help: "list commands",
  whoami: "who I am",
  about: "short introduction",
  experience: "work history",
  projects: "what I've built",
  skills: "tools I use",
  stack: "core stack",
  education: "where I study",
  contact: "how to reach me",
  resume: "download my résumé",
  faq: "common questions",
  theme: "theme <light|dark|system>",
  clear: "clear the screen",
  neofetch: "system summary",
};

const contact = () => [`Email: ${profile.email}`, `GitHub: ${profile.github}`, `LinkedIn: ${profile.linkedin}`, `Résumé: ${profile.resume}`];

export function run(input: string): Result {
  const [cmd = "", ...args] = input.trim().split(/\s+/);
  const c = cmd.toLowerCase();
  switch (c) {
    case "help":
      return { lines: COMMANDS.map((k) => `${k.padEnd(12)}${helpText[k]}`) };
    case "whoami":
      return { lines: [profile.name, `${profile.title} at Nest Nepal (NestSMS) since Feb 2026`, profile.location, profile.status] };
    case "about":
      return { lines: [aboutIntro, profile.about] };
    case "experience":
      return {
        lines: experience.flatMap((e) => [e.dates, `${e.role} · ${e.company}`, ...e.bullets.map((b) => `- ${b}`), ""]).slice(0, -1),
      };
    case "projects":
      return {
        lines: [
          ...projects.flatMap((p) => [`${p.title}${p.badge ? ` [${p.badge}]` : ""}`, p.stack.join(", "), p.links[0].href, ""]),
          `Other: ${otherProjects.map((p) => p.title).join("; ")}`,
        ],
      };
    case "skills":
      return { lines: skills.map((g) => `${g.group}: ${g.items.join(", ")}`) };
    case "stack":
      return { lines: [stackMarquee.join(" · ")] };
    case "education":
      return { lines: [...education.map((e) => `${e.dates}  ${e.title}, ${e.place}`), ...extras] };
    case "contact":
      return { lines: contact() };
    case "resume":
      return { lines: [`Opening ${profile.resume}`], action: { type: "resume" } };
    case "faq":
      return { lines: [...faq.map((f, i) => `${i + 1}. ${f.q}`), 'Open #faq for the answers.'], action: { type: "faq" } };
    case "theme": {
      const v = args[0]?.toLowerCase();
      if (v === "light" || v === "dark" || v === "system") return { lines: [`theme set to ${v}`], action: { type: "theme", value: v } };
      return { lines: ["usage: theme <light|dark|system>"] };
    }
    case "clear":
      return { lines: [], action: { type: "clear" } };
    case "neofetch":
      return { lines: [...neofetchLogo.map((l, i) => `${l}  ${neofetchLines[i] ?? ""}`), ...neofetchLines.slice(neofetchLogo.length).map((l) => " ".repeat(18) + l)] };
    case "wanted": {
      // Easter egg (not in help): ASCII bounty poster, a nod to One Piece.
      const row = (t = "") => `|${t.padStart(Math.ceil((34 + t.length) / 2)).padEnd(34)}|`;
      return {
        lines: [
          "+----------------------------------+",
          row("W A N T E D"),
          row(),
          row(".-----------."),
          row("_|___________|_"),
          row("(  ^       ^  )"),
          row("(     ___     )"),
          row("'-----------'"),
          row(),
          row(profile.name.toUpperCase()),
          row("Backend Developer"),
          row(),
          row("BOUNTY: one merged PR at a time"),
          row("ONLINE OR OFFLINE"),
          "+----------------------------------+",
          'Set sail: try "sudo hire-rohan".',
        ],
      };
    }
    case "gomu":
      // Easter egg (not in help): the output stretches like rubber (ShellLive plays it when motion is allowed).
      return { lines: ["Stretching... boing!"], action: { type: "gomu" } };
    case "set-sail":
      // Easter egg (not in help): the experience entries as a voyage route, oldest first.
      return {
        lines: [
          "Setting course...",
          ...[...experience].reverse().map((e, i) => `${i + 1}. ${e.dates}  ${e.role} @ ${e.company}`),
          "Log Pose is locked on. Fair winds!",
        ],
      };
    case "sudo":
      if (args[0] === "hire-rohan")
        return { lines: ["[sudo] password for recruiter: ********", "Permission granted.", `Email: ${profile.email}`, `LinkedIn: ${profile.linkedin}`, `Résumé: ${profile.resume}`] };
      return { lines: [`command not found: ${input.trim()}. Try "help".`] };
    default:
      return { lines: [`command not found: ${cmd}. Try "help".`] };
  }
}
