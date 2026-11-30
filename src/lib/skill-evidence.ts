import { experience, otherProjects, projects } from "@/data/profile";

const alias: Record<string, string[]> = {
  "linux (arch)": ["linux"],
  django: ["django", "django rest framework"],
  "mysql/mariadb": ["mysql/mariadb", "mysql"],
};

const norm = (s: string) => s.trim().toLowerCase();

/** True when `skill` appears in a tech/stack array. */
export function matchesTech(skill: string, tech: readonly string[] | undefined) {
  if (!skill || !tech) return false;
  const wanted = alias[norm(skill)] ?? [norm(skill)];
  return tech.some((t) => wanted.includes(norm(t)));
}

export interface Evidence {
  id: string;
  label: string;
}

export const experienceId = (i: number) => `exp-${i}`;
export const projectId = (i: number) => `project-${i}`;
export const otherId = (i: number) => `other-${i}`;

const byTitle = (list: readonly { title: string }[], start: string) => list.findIndex((p) => p.title.startsWith(start));

// Skills that profile.ts shows in a project's text rather than its tech/stack array. Each entry names a real line in profile.ts.
const textEvidence: Record<string, Evidence[]> = {
  "jwt/oauth 2.0": [
    { id: projectId(byTitle(projects, "Sales")), label: projects[byTitle(projects, "Sales")].title },
    { id: projectId(byTitle(projects, "OAuth")), label: projects[byTitle(projects, "OAuth")].title },
    { id: otherId(byTitle(otherProjects, "NestJS CRUD")), label: otherProjects[byTitle(otherProjects, "NestJS CRUD")].title },
  ],
  c: [{ id: otherId(byTitle(otherProjects, "DSA")), label: otherProjects[byTitle(otherProjects, "DSA")].title }],
};

export function evidenceFor(skill: string): Evidence[] {
  return [
    ...experience.flatMap((e, i) => (matchesTech(skill, e.tech) ? [{ id: experienceId(i), label: e.company }] : [])),
    ...projects.flatMap((p, i) => (matchesTech(skill, p.stack) ? [{ id: projectId(i), label: p.title }] : [])),
    ...(textEvidence[norm(skill)] ?? []),
  ];
}

export const isEvidence = (skill: string, id: string) => !!skill && evidenceFor(skill).some((e) => e.id === id);
