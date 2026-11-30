import { experience, projects } from "@/data/profile";

const alias: Record<string, string[]> = {
  "linux (arch)": ["linux"],
  django: ["django", "django rest framework"],
  "mysql/mariadb": ["mysql/mariadb", "mysql"],
};

const norm = (s: string) => s.trim().toLowerCase();

/** True when `skill` appears in a tech/stack array. Prose is never matched, so no claim is invented. */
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

export function evidenceFor(skill: string): Evidence[] {
  return [
    ...experience.flatMap((e, i) => (matchesTech(skill, e.tech) ? [{ id: experienceId(i), label: e.company }] : [])),
    ...projects.flatMap((p, i) => (matchesTech(skill, p.stack) ? [{ id: projectId(i), label: p.title }] : [])),
  ];
}
