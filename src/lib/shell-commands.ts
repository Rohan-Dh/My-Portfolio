import { aboutIntro, education, experience, extras, faq, otherProjects, profile, projects, sections, skills, stackMarquee } from "@/data/profile";
import { TERM } from "./term-colors";
import { neofetchLines, neofetchLogo } from "./neofetch";
import { COMMANDS } from "./shell-names";

export type Action =
  | { type: "clear" }
  | { type: "resume" }
  | { type: "faq" }
  | { type: "theme"; value: string }
  | { type: "gomu" }
  | { type: "goto"; id: string }
  | { type: "open"; href: string }
  | { type: "copy" }
  | { type: "term"; id: string }
  | { type: "motion"; on: boolean }
  | { type: "history" };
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
  color: "terminal colour: color <name>",
  motion: "motion <on|off>",
  ls: "list the site's sections",
  cd: "jump to a section: cd <section>",
  open: "open <github|linkedin|resume|source>",
  copy: "copy email",
  date: "time in Bhaktapur (NPT)",
  history: "commands you've run",
  echo: "echo <text>",
  clear: "clear the screen",
  neofetch: "system summary",
};

const links: Record<string, string> = { github: profile.github, linkedin: profile.linkedin, resume: profile.resume, source: profile.sourceRepo };

/** Arguments Tab can complete, per command. */
export const ARGS: Record<string, readonly string[]> = {
  cd: ["~", ...sections.map((s) => s.id)],
  open: Object.keys(links),
  color: TERM.map((t) => t.id),
  theme: ["light", "dark", "system"],
  motion: ["on", "off"],
  copy: ["email"],
};

const contact = () => [`Email: ${profile.email}`, `GitHub: ${profile.github}`, `LinkedIn: ${profile.linkedin}`, `Résumé: ${profile.resume}`];

export function run(input: string): Result {
  const [cmd = "", ...args] = input.trim().split(/\s+/);
  const c = cmd.toLowerCase();
  switch (c) {
    case "help":
      return { lines: COMMANDS.map((k) => `${k.padEnd(12)}${helpText[k]}`) };
    case "whoami":
      return { lines: [profile.name, `${profile.title} at ${profile.company} (${profile.product}) since ${profile.joined}`, profile.location, profile.status] };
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
    case "color": {
      const t = TERM.find((x) => x.id === args[0]?.toLowerCase());
      if (t) return { lines: [`terminal colour: ${t.label}`], action: { type: "term", id: t.id } };
      return { lines: [`usage: color <${TERM.map((x) => x.id).join("|")}>`] };
    }
    case "motion": {
      const v = args[0]?.toLowerCase();
      if (v === "on" || v === "off") return { lines: [`animations ${v}`], action: { type: "motion", on: v === "on" } };
      return { lines: ["usage: motion <on|off>"] };
    }
    case "ls":
      return { lines: [["~", ...sections.map((s) => s.id)].map((d) => `${d}/`).join("  ")] };
    case "cd": {
      const d = (args[0] ?? "~").toLowerCase().replace(/\/$/, "");
      if (d === "~" || d === "/" || d === "..") return { lines: [], action: { type: "goto", id: "top" } };
      const s = sections.find((x) => x.id === d);
      if (s) return { lines: [], action: { type: "goto", id: s.id } };
      return { lines: [`cd: no such section: ${args[0]}. Try "ls".`] };
    }
    case "open": {
      const key = args[0]?.toLowerCase() ?? "";
      const href = Object.prototype.hasOwnProperty.call(links, key) ? links[key] : undefined;
      if (href) return { lines: [`opening ${href}`], action: { type: "open", href } };
      return { lines: [`usage: open <${Object.keys(links).join("|")}>`] };
    }
    case "copy":
      if (args[0]?.toLowerCase() === "email") return { lines: [`copying ${profile.email}`], action: { type: "copy" } };
      return { lines: ["usage: copy email"] };
    case "date": {
      // Bhaktapur keeps UTC+5:45 all year (no DST): shift UTC by 345 minutes and relabel.
      const npt = new Date(Date.now() + 345 * 60_000).toUTCString().replace("GMT", "NPT (UTC+5:45)");
      return { lines: [`${npt} · Bhaktapur, Nepal`] };
    }
    case "history":
      return { lines: [], action: { type: "history" } };
    case "echo":
      return { lines: [args.join(" ")] };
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
