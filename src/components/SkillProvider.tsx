import { useMemo, useState, type ReactNode } from "react";
import { SkillContext } from "@/lib/skill-context";

// Shared selection: skills, timeline chips and project tiles all read it.
const SkillProvider = ({ children }: { children: ReactNode }) => {
  const [skill, setSkill] = useState("");
  const value = useMemo(() => ({ skill, select: setSkill }), [skill]);
  return <SkillContext.Provider value={value}>{children}</SkillContext.Provider>;
};

export default SkillProvider;
