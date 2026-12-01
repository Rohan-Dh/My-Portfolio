import { createContext, useContext } from "react";

export interface SkillCtx {
  skill: string;
  select: (s: string) => void;
}

export const SkillContext = createContext<SkillCtx>({ skill: "", select: () => {} });

export const useSkill = () => useContext(SkillContext);
