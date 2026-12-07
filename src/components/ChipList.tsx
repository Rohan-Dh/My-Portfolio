import { useMounted } from "@/hooks/use-mounted";
import { useSkill } from "@/lib/skill-context";
import { navigateTo } from "@/lib/navigation";

// Plain chips on the server and without JS; after mount each chip selects that skill in the skills explorer.
const ChipList = ({ items, link = false }: { items: string[]; link?: boolean }) => {
  const mounted = useMounted();
  const { skill, select } = useSkill();
  return (
    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
      {items.map((t) => (
        <li key={t}>
          {link && mounted ? (
            <button
              type="button"
              className="chip chip-link"
              aria-pressed={skill === t}
              onClick={() => {
                select(t);
                navigateTo("skills");
              }}
            >
              {t}
            </button>
          ) : (
            <span className={link ? "chip chip-link" : "chip"}>{t}</span>
          )}
        </li>
      ))}
    </ul>
  );
};

export default ChipList;
