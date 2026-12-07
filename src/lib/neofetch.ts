import { education, profile } from "@/data/profile";

export const neofetchLogo = [
  "██████▄  █████▄ ",
  "██   ▀██ ██  ▀██",
  "██▄▄▄██▀ ██   ██",
  "██▀▀██▄  ██   ██",
  "██  ▀██▄ ██  ▄██",
  "██    ▀█ █████▀ ",
];

export const neofetchHead = ["rohan@arch", "----------"];

export const neofetchRows: [string, string][] = [
  ["OS", "Omarchy (Arch Linux + Hyprland)"],
  ["Role", profile.title],
  ["At", `${profile.company} (${profile.product}), since ${profile.joined}`],
  ["Stack", "Node.js, Express, TypeScript, NestJS"],
  ["Data", "PostgreSQL, MySQL/MariaDB, Redis, BullMQ"],
  ["Infra", "Docker, Linux"],
  ["Study", `BSc CSIT, ${education[0].place}`],
  ["Home", `${profile.location} (UTC+5:45)`],
  ["Status", profile.status],
];

export const neofetchLines = [...neofetchHead, ...neofetchRows.map(([k, v]) => `${k.padEnd(8)}${v}`)];
