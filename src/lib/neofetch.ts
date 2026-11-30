import { education, profile } from "@/data/profile";

export const neofetchLogo = [
  "#####    ####     ",
  "#    #   #   #    ",
  "#    #   #    #   ",
  "#####    #    #   ",
  "#  #     #    #   ",
  "#   #    #    #   ",
  "#    #   #   #    ",
  "#     #  ####     ",
];

const kv = (k: string, v: string) => `${k.padEnd(8)}${v}`;

export const neofetchLines = [
  "rohan@arch",
  "----------",
  kv("OS", "Omarchy (Arch Linux + Hyprland)"),
  kv("Role", profile.title),
  kv("At", "Nest Nepal (NestSMS), since Feb 2026"),
  kv("Stack", "Node.js, Express, TypeScript, NestJS"),
  kv("Data", "PostgreSQL, MySQL/MariaDB, Redis, BullMQ"),
  kv("Infra", "Docker, Linux"),
  kv("Study", `BSc CSIT, ${education[0].place}`),
  kv("Home", `${profile.location} (UTC+5:45)`),
  kv("Status", profile.status),
];
