export const SITE_URL = "https://www.rohandhungana.com.np";

export const profile = {
  name: "Rohan Dhungana",
  updated: "2026-12-07",
  metaDescription: "Rohan Dhungana, backend developer in Bhaktapur, Nepal. Builds APIs, queues and workers with Node.js, TypeScript, PostgreSQL, Redis, BullMQ. Open to remote work.",
  socialDescription: "Backend developer in Bhaktapur, Nepal, building APIs, queues and background workers with Node.js, TypeScript, PostgreSQL, Redis and BullMQ. Open to remote work.",
  title: "Backend Developer",
  company: "Nest Nepal",
  product: "NestSMS",
  joined: "Feb 2026",
  joinedLong: "February 2026",
  emisCommits: { own: 69, total: 242 },
  location: "Bhaktapur, Nepal",
  status: "Open to remote work",
  email: "rohandhungana2002@gmail.com",
  github: "https://github.com/Rohan-Dh",
  linkedin: "https://www.linkedin.com/in/rohan-dhungana",
  sourceRepo: "https://github.com/Rohan-Dh/My-Portfolio",
  resume: "/profResume.pdf",
  formAction: "https://formspree.io/f/xgvrvndy",
  pitch: "Backend developer building APIs, queues and background workers with Node.js, TypeScript, PostgreSQL, Redis and BullMQ.",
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
  { id: "faq", label: "FAQ" },
  { id: "contact", label: "Contact" },
] as const;

export interface Experience {
  id: string;
  dates: string;
  role: string;
  company: string;
  place?: string;
  summary?: string;
  bullets: string[];
  tech?: string[];
  link?: { href: string; label: string };
}

export const nestWork = {
  api: "Build and maintain REST APIs in Node.js, Express and TypeScript.",
  security: "API keys, permissions and two-factor authentication with tenant isolation, so one customer never sees another's data.",
  queues: "SMS processing and bulk messaging: background workers, webhook delivery and scheduled jobs on Redis + BullMQ.",
  data: "Data layer on PostgreSQL and MySQL/MariaDB with Prisma ORM; database migrations, including moving from MariaDB to PostgreSQL (v1 → v2 platform migration).",
  deployment: "Docker, Linux VPS deployments and production troubleshooting; Git-based collaborative workflow with PR reviews.",
};

export const experience: Experience[] = [
  {
    id: "exp-0",
    dates: "Feb 2026 – Present",
    role: "Backend Developer",
    company: "Nest Nepal (NestSMS)",
    place: "Nepal",
    summary: "NestSMS is a multi-tenant SMS platform (v1 on MariaDB, v2 on PostgreSQL).",
    bullets: Object.values(nestWork),
    tech: ["Node.js", "Express", "TypeScript", "PostgreSQL", "MySQL/MariaDB", "Prisma", "Redis", "BullMQ", "Docker", "Linux", "REST APIs"],
  },
  {
    id: "exp-1",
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
  id: string;
  evidenceSkills?: string[];
  title: string;
  badge?: string;
  description: string;
  stack: string[];
  links: { href: string; label: string; kind: "repo" | "live" }[];
  featured?: boolean;
}

export const projects: Project[] = [
  {
    id: "project-0",
    evidenceSkills: ["JWT/OAuth 2.0"],
    title: "Sales Leaderboard API",
    featured: true,
    description:
      "NestJS REST API that records sales agents' sales and ranks them on a paginated leaderboard computed in PostgreSQL (aggregates + dense ranking). JWT auth in cookies with hashed refresh-token rotation in Redis, login lockout via a Redis counter, and role/permission guards via custom decorators.",
    stack: ["NestJS", "TypeORM", "PostgreSQL", "Redis", "Docker", "Swagger"],
    links: [{ href: "https://github.com/Rohan-Dh/Sales", label: "Repo", kind: "repo" }],
  },
  {
    id: "project-1",
    evidenceSkills: ["JWT/OAuth 2.0"],
    title: "OAuth 2.0 + PKCE, built from scratch",
    badge: "Learning project",
    description:
      "Three Express apps implementing the Authorization Code flow with PKCE: an authorization server issuing RS256-signed JWTs with a JWKS endpoint, a resource server verifying tokens (issuer/audience), and a client handling state, PKCE and refresh. Single-use 5-minute auth codes and an allow-listed redirect URI.",
    stack: ["Node.js", "Express", "jose"],
    links: [{ href: "https://github.com/Rohan-Dh/OAuth-with-Auth-Resource-and-Client", label: "Repo", kind: "repo" }],
  },
  {
    id: "project-2",
    title: "MarketStat — inventory & profit tracking",
    description:
      "Django app for a trader to record purchases, sell quantities to buyers and see profit/loss per transaction, with a Chart.js sales-analysis view that groups by hour, day, week or month depending on the date range.",
    stack: ["Python", "Django", "MySQL", "Chart.js"],
    links: [{ href: "https://github.com/Rohan-Dh/MarketStat", label: "Repo", kind: "repo" }],
  },
];

export interface OtherProject {
  id: string;
  title: string;
  badge?: string;
  description: string;
  evidenceSkills?: string[];
  links: { href: string; label: string }[];
}

export const otherProjects: OtherProject[] = [
  {
    id: "other-0",
    evidenceSkills: ["JWT/OAuth 2.0"],
    title: "NestJS CRUD with Google sign-in",
    badge: "WIP",
    description: "NestJS + TypeORM API with Google OAuth via Arctic (PKCE, state in Redis), JWT access/refresh tokens.",
    links: [{ href: "https://github.com/Rohan-Dh/NESTJS-CRUD", label: "Repo" }],
  },
  {
    id: "other-1",
    title: "URL Shortener (Django)",
    description: "Server-rendered URL shortener with Base62 codes, click counts, expiry and QR codes.",
    links: [{ href: "https://github.com/Rohan-Dh/Url-Shortener", label: "Repo" }],
  },
  {
    id: "other-2",
    evidenceSkills: ["C"],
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
  {
    icon: "ship",
    title: "One Piece",
    text: "I'm a One Piece fan (Japanese anime). Between deploys, I'm somewhere on the Grand Line.",
  },
] as const;

export const stackMarquee = [
  "Node.js",
  "Express",
  "TypeScript",
  "NestJS",
  "PostgreSQL",
  "MySQL/MariaDB",
  "Prisma",
  "TypeORM",
  "Redis",
  "BullMQ",
  "Docker",
  "Linux",
  "Django/DRF",
];

export const roleWords = ["Backend Developer", "Node.js · TypeScript", "PostgreSQL · Redis · BullMQ", "Linux (Arch + Hyprland)"];

export const aboutIntro = `I'm Rohan, a backend developer from ${profile.location}, open to remote work. Since ${profile.joinedLong} I've been working on ${profile.product} at ${profile.company}.`;

export const faq: { q: string; a: string }[] = [
  {
    q: "Who is Rohan Dhungana?",
    a: "Rohan Dhungana is a backend developer based in Bhaktapur, Nepal. Since February 2026 he has been a Backend Developer at Nest Nepal, working on NestSMS with Node.js, Express, TypeScript, PostgreSQL, Redis and BullMQ.",
  },
  {
    q: "Is Rohan open to remote work, and what time zone is he in?",
    a: "Yes, he is open to remote work. He is based in Bhaktapur, Nepal and works on Nepal Time (UTC+5:45). For a specific role or schedule, email rohandhungana2002@gmail.com.",
  },
  {
    q: "What is his main tech stack?",
    a: "Node.js, Express, TypeScript and NestJS for APIs; PostgreSQL and MySQL/MariaDB with Prisma or TypeORM; Redis and BullMQ for queues and background jobs; Docker and Linux for deployment. He has also built backends with Django and Django REST Framework.",
  },
  {
    q: "What does he work on at Nest Nepal?",
    a: "He builds and maintains the NestSMS REST APIs: API keys, permissions and two-factor authentication with tenant isolation; SMS processing and bulk messaging with background workers, webhook delivery and scheduled jobs on Redis and BullMQ; and the data layer on PostgreSQL and MySQL/MariaDB with Prisma.",
  },
  {
    q: "Has he worked on database migrations?",
    a: "Yes. At Nest Nepal he works on database migrations, including moving the platform from MariaDB to PostgreSQL (the NestSMS v1 to v2 migration).",
  },
  {
    q: "How does he approach authentication and security?",
    a: "At work he builds API keys, permissions and two-factor authentication with tenant isolation, so one customer never sees another's data. In his own projects he has implemented OAuth 2.0 with PKCE from scratch (RS256-signed JWTs with a JWKS endpoint), and JWT cookie auth with hashed refresh-token rotation in Redis and login lockout.",
  },
  {
    q: "Does he have NestJS experience?",
    a: "Yes. His Sales Leaderboard API is a NestJS REST API with TypeORM, PostgreSQL, Redis, Docker and Swagger that ranks sales agents on a paginated leaderboard computed in PostgreSQL, with role/permission guards built from custom decorators. He is also building a NestJS + TypeORM API with Google sign-in.",
  },
  {
    q: "Does he work with Python and Django?",
    a: "Yes. From September 2024 to July 2025 he was a backend contributor to a Django REST Framework backend for a college Education Management Information System, and the top contributor to that repository (69 of 242 commits). He also built MarketStat, a Django inventory and profit-tracking app.",
  },
  {
    q: "What DevOps and Linux experience does he have?",
    a: "He handles Docker, Linux VPS deployments and production troubleshooting at Nest Nepal, and has worked with Nginx, Apache, DNS (BIND) and SSL/TLS. His daily driver is Omarchy (Arch Linux + Hyprland).",
  },
  {
    q: "Does he do frontend work?",
    a: "Frontend is a secondary skill: he has worked with React, Next.js and Tailwind CSS, while his focus is backend development.",
  },
  {
    q: "What is his education?",
    a: "He is pursuing a BSc in Computer Science and Information Technology (CSIT) at New Summit College (January 2023 – ongoing), after completing +2 Science (Computer Science) at Kanchanjunga Secondary School.",
  },
  {
    q: "How can I contact Rohan or get his résumé?",
    a: "Email rohandhungana2002@gmail.com, or find him on GitHub (Rohan-Dh) and LinkedIn (rohan-dhungana). His résumé can be downloaded from this site at /profResume.pdf.",
  },
];
