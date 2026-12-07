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

export const experienceId = (i: number) => experience[i].id;
export const projectId = (i: number) => projects[i].id;
export const otherId = (i: number) => otherProjects[i].id;

export function evidenceFor(skill: string): Evidence[] {
  return [
    ...experience.flatMap((e, i) => (matchesTech(skill, e.tech) ? [{ id: experienceId(i), label: e.company }] : [])),
    ...projects.flatMap((p) => (matchesTech(skill, p.stack) || matchesTech(skill, p.evidenceSkills) ? [{ id: p.id, label: p.title }] : [])),
    ...otherProjects.flatMap((p) => (matchesTech(skill, p.evidenceSkills) ? [{ id: p.id, label: p.title }] : [])),
  ];
}

export const isEvidence = (skill: string, id: string) => !!skill && evidenceFor(skill).some((e) => e.id === id);
