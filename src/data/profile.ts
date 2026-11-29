export const SITE_URL = "https://www.rohandhungana.com.np";

export const profile = {
  name: "Rohan Dhungana",
  title: "Backend Developer",
  location: "Bhaktapur, Nepal",
  status: "Open to remote work",
  email: "rohandhungana2002@gmail.com",
  github: "https://github.com/Rohan-Dh",
  linkedin: "https://www.linkedin.com/in/rohan-dhungana",
  sourceRepo: "https://github.com/Rohan-Dh/My-Portfolio",
  resume: "/profResume.pdf",
  formAction: "https://formspree.io/f/xgvrvndy",
  pitch:
    "Backend developer building multi-tenant SMS infrastructure at Nest Nepal (NestSMS) with Node.js, TypeScript, PostgreSQL, Redis and BullMQ.",
  about:
    "I'm particularly interested in backend architecture, DevOps, distributed systems and how software works behind the scenes.",
};

export const sections = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "beyond", label: "Beyond code" },
  { id: "contact", label: "Contact" },
] as const;

export interface Experience {
  dates: string;
  role: string;
  company: string;
  place?: string;
  summary?: string;
  bullets: string[];
  tech?: string[];
  link?: { href: string; label: string };
}

export const experience: Experience[] = [
  {
    dates: "Feb 2026 – Present",
    role: "Backend Developer",
    company: "Nest Nepal (NestSMS)",
    place: "Nepal",
    summary: "NestSMS is a multi-tenant bulk-SMS platform (v1 on MariaDB, v2 on PostgreSQL).",
    bullets: [
      "Build and maintain REST APIs in Node.js, Express and TypeScript for a multi-tenant SMS platform.",
      "API keys, permissions and two-factor authentication with tenant isolation, so one customer never sees another's data.",
      "SMS processing and bulk messaging: background workers, webhook delivery and scheduled jobs on Redis + BullMQ.",
      "Data layer on PostgreSQL and MySQL/MariaDB with Prisma ORM; database migrations, including moving from MariaDB to PostgreSQL (v1 → v2 platform migration).",
      "Docker, Linux VPS deployments and production troubleshooting; Git-based collaborative workflow with PR reviews.",
    ],
    tech: ["Node.js", "Express", "TypeScript", "PostgreSQL", "MySQL/MariaDB", "Prisma", "Redis", "BullMQ", "Docker", "Linux", "REST APIs"],
  },
  {
    dates: "Sep 2024 – Jul 2025",
    role: "Backend contributor",
    company: "Education Management Information System (team project)",
    summary:
      "Django REST Framework backend for a college EMIS used by a Flutter mobile app; JWT auth (SimpleJWT), Swagger (drf-yasg).",
    bullets: [
      "Built assignment module APIs and attendance filtering, fixed the Swagger login, and added the AdminLTE admin dashboard.",
      "Top contributor to the repository (69 of 242 commits).",
    ],
    tech: ["Django REST Framework", "SimpleJWT", "drf-yasg", "Python"],
    link: { href: "https://github.com/Rohan-Dh/Education-Management-Information-System", label: "Repo (fork)" },
  },
];

export interface Project {
  title: string;
  badge?: string;
  description: string;
  stack: string[];
  links: { href: string; label: string; kind: "repo" | "live" }[];
  featured?: boolean;
}

export const projects: Project[] = [
  {
    title: "Sales Leaderboard API",
    featured: true,
    description:
      "NestJS REST API that records sales agents' sales and ranks them on a paginated leaderboard computed in PostgreSQL (aggregates + dense ranking). JWT auth in cookies with hashed refresh-token rotation in Redis, login lockout via a Redis counter, and role/permission guards via custom decorators.",
    stack: ["NestJS", "TypeORM", "PostgreSQL", "Redis", "Docker", "Swagger"],
    links: [{ href: "https://github.com/Rohan-Dh/Sales", label: "Repo", kind: "repo" }],
  },
  {
    title: "OAuth 2.0 + PKCE, built from scratch",
    badge: "Learning project",
    description:
      "Three Express apps implementing the Authorization Code flow with PKCE: an authorization server issuing RS256-signed JWTs with a JWKS endpoint, a resource server verifying tokens (issuer/audience), and a client handling state, PKCE and refresh. Single-use 5-minute auth codes and an allow-listed redirect URI.",
    stack: ["Node.js", "Express", "jose"],
    links: [{ href: "https://github.com/Rohan-Dh/OAuth-with-Auth-Resource-and-Client", label: "Repo", kind: "repo" }],
  },
  {
    title: "MarketStat — inventory & profit tracking",
    description:
      "Django app for a trader to record purchases, sell quantities to buyers and see profit/loss per transaction, with a Chart.js sales-analysis view that groups by hour, day, week or month depending on the date range.",
    stack: ["Python", "Django", "MySQL", "Chart.js"],
    links: [{ href: "https://github.com/Rohan-Dh/MarketStat", label: "Repo", kind: "repo" }],
  },
];

export const otherProjects = [
  {
    title: "NestJS CRUD with Google sign-in",
    badge: "WIP",
    description: "NestJS + TypeORM API with Google OAuth via Arctic (PKCE, state in Redis), JWT access/refresh tokens.",
    links: [{ href: "https://github.com/Rohan-Dh/NESTJS-CRUD", label: "Repo" }],
  },
  {
    title: "URL Shortener (Django)",
    description: "Server-rendered URL shortener with Base62 codes, click counts, expiry and QR codes.",
    links: [{ href: "https://github.com/Rohan-Dh/Url-Shortener", label: "Repo" }],
  },
  {
    title: "DSA & Numerical Methods in C",
    description:
      "Data structures (stacks, BST, hashing with linear/quadratic probing) and 26 numerical-method programs (bisection, Newton-Raphson, Gauss-Seidel, LU, Simpson's rule…).",
    links: [
      { href: "https://github.com/Rohan-Dh/DSA", label: "DSA repo" },
      { href: "https://github.com/Rohan-Dh/Numerical_Method", label: "Numerical methods repo" },
    ],
  },
];

export const skills = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "C", "SQL"] },
  {
    group: "Backend",
    items: ["Node.js", "Express", "NestJS", "Django", "Django REST Framework", "REST APIs", "JWT/OAuth 2.0", "WebSockets"],
  },
  { group: "Data & queues", items: ["PostgreSQL", "MySQL/MariaDB", "Prisma", "TypeORM", "Redis", "BullMQ"] },
  {
    group: "Infra & tools",
    items: ["Docker", "Linux (Arch)", "Nginx", "Apache", "DNS (BIND)", "SSL/TLS", "Git", "GitHub", "Postman"],
  },
  { group: "Frontend (secondary)", items: ["React", "Next.js", "Tailwind CSS"] },
];

export const education = [
  { dates: "Jan 2023 – Ongoing", title: "BSc Computer Science & Information Technology (CSIT)", place: "New Summit College" },
  { dates: "2020 – 2022", title: "+2 Science (Computer Science)", place: "Kanchanjunga Secondary School" },
];

export const extras = [
  "Certifications: 60-hour Android Workshop Training; Python Bootcamp.",
  "Activities: organizer of TechTrix 2023; participant in the college Idea Pitching Competition.",
];

export const beyond = [
  {
    icon: "terminal",
    title: "Linux & customization",
    text: "My daily driver is Omarchy (Arch Linux + Hyprland). I enjoy customizing my desktop, terminal, workflows and dev environment.",
  },
  {
    icon: "github",
    title: "Open source",
    text: "Interested in GitHub, open-source projects and contributing to the developer community.",
  },
  { icon: "keyboard", title: "Mechanical keyboards", text: "Hall Effect keyboards and different keyboard technologies." },
  { icon: "bike", title: "Motorcycles", text: "Their technology and comparing different models." },
  {
    icon: "sparkles",
    title: "Technology exploration",
    text: "Experimenting with developer tools, AI coding agents, infrastructure and new technologies.",
  },
] as const;
