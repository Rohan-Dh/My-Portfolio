import { experience } from "@/data/profile";

const bullets = experience[0].bullets;

interface Stage {
  label: string;
  /** Balanced label lines for the horizontal layout. */
  lines: string[];
  caption: string;
  /** Index into experience[0].bullets, so the text has one source. */
  bullet: number;
}

export const stages: Stage[] = [
  { label: "Client · API key", lines: ["Client", "API key"], caption: "Requests arrive with an API key.", bullet: 1 },
  { label: "Permissions · Tenant isolation · 2FA", lines: ["Permissions", "Tenant isolation", "2FA"], caption: "Permissions, two-factor authentication and tenant isolation.", bullet: 1 },
  { label: "REST API", lines: ["REST API"], caption: "Node.js, Express and TypeScript.", bullet: 0 },
  { label: "Job on Redis + BullMQ", lines: ["Job on", "Redis + BullMQ"], caption: "Work is queued as a job.", bullet: 2 },
  { label: "Background worker", lines: ["Background", "worker"], caption: "A worker sends SMS.", bullet: 2 },
  { label: "Webhooks · Scheduled jobs", lines: ["Webhooks", "Scheduled jobs"], caption: "Webhook delivery and scheduled jobs.", bullet: 2 },
  { label: "PostgreSQL · MySQL/MariaDB (Prisma)", lines: ["PostgreSQL", "MySQL/MariaDB", "(Prisma)"], caption: "Data layer with Prisma.", bullet: 3 },
  { label: "Docker · Linux VPS", lines: ["Docker · Linux VPS"], caption: "Deployments and production troubleshooting.", bullet: 4 },
];

export const NODES = 7;
export const RAIL = 7;
export const bulletText = (i: number) => bullets[stages[i].bullet];
export const note = ["v1 on MariaDB → v2 on PostgreSQL", "database migrations"];

export function wrap(text: string, max: number) {
  const lines: string[] = [];
  for (const w of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && last.length + 1 + w.length <= max) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  return lines;
}

/** Label lines: split on " · " first, then wrap segments that are still too long. */
export const labelLines = (s: string, max: number) => s.split(" · ").flatMap((seg) => wrap(seg, max));

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Layout {
  key: "d" | "m";
  w: number;
  h: number;
  node: (i: number) => Box;
  route: string;
  ticks: string[];
  rail: Box;
  note: Box;
  vertical: boolean;
}

const dNode = (i: number): Box => ({ x: 20 + i * 170, y: 16, w: 140, h: 64 });
export const desktop: Layout = {
  key: "d",
  w: 1200,
  h: 270,
  node: dNode,
  route: `M90 48 L1110 48`,
  ticks: [],
  rail: { x: 20, y: 214, w: 1160, h: 44 },
  note: { x: 940, y: 154, w: 240, h: 46 },
  vertical: false,
};

const mNode = (i: number): Box => ({ x: 40, y: 30 + i * 124, w: 280, h: 108 });
const mMid = (i: number) => 30 + i * 124 + 54;
export const mobile: Layout = {
  key: "m",
  w: 360,
  h: 1016,
  node: mNode,
  route: `M20 ${mMid(0)} L20 ${mMid(6)}`,
  ticks: Array.from({ length: 7 }, (_, i) => `M20 ${mMid(i)} H40`),
  rail: { x: 40, y: 950, w: 280, h: 52 },
  note: { x: 40, y: 894, w: 280, h: 44 },
  vertical: true,
};
