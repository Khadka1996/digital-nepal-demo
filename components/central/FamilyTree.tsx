"use client";

import { CITIZENS, FAMILY_LINKS } from "@/lib/central/mockData";
import { ageOf } from "@/lib/central/aggregations";

interface PersonBoxProps {
  citizenId: string | null;
  nameFallback?: string | null;
  onSelect?: (id: string) => void;
  highlight?: boolean;
}

function PersonBox({ citizenId, nameFallback, onSelect, highlight }: PersonBoxProps) {
  const person = citizenId ? CITIZENS.find((c) => c.id === citizenId) : null;
  if (!person && !nameFallback) {
    return <div className="w-[132px] h-[54px] rounded-lg border border-dashed border-line bg-[#FAFBFC] flex items-center justify-center text-[10.5px] text-muted2 font-semibold">Not registered</div>;
  }
  return (
    <div
      onClick={() => person && onSelect?.(person.id)}
      className={`w-[132px] rounded-lg border px-2.5 py-2 flex flex-col items-center gap-0.5 text-center ${
        highlight ? "border-action bg-action-dim/40" : person ? "border-line bg-white cursor-pointer hover:border-navy-800" : "border-dashed border-line bg-[#FAFBFC]"
      }`}
    >
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-extrabold ${person?.sex === "FEMALE" ? "bg-[#FCE7EA] text-action" : "bg-[#EAF0FB] text-navy-800"}`}>
        {(person?.name_en || nameFallback || "?").split(" ").map((n) => n[0]).slice(0, 2).join("")}
      </div>
      <div className="text-[11.5px] font-bold text-ink leading-tight truncate w-full">{person?.name_en || nameFallback}</div>
      {person && <div className="text-[10px] text-muted2">{person.sex === "MALE" ? "M" : person.sex === "FEMALE" ? "F" : "O"} · Age {ageOf(person.dob)}</div>}
      {!person && <div className="text-[10px] text-muted2">Not in registry</div>}
    </div>
  );
}

export default function FamilyTree({ citizenId, onSelect }: { citizenId: string; onSelect?: (id: string) => void }) {
  const links = FAMILY_LINKS.filter((f) => f.citizen_id === citizenId);
  const father = links.find((f) => f.relation_type === "FATHER");
  const mother = links.find((f) => f.relation_type === "MOTHER");
  const spouse = links.find((f) => f.relation_type === "SPOUSE");
  const children = links.filter((f) => f.relation_type === "CHILD");

  const hasParents = father || mother;
  const hasChildren = children.length > 0;

  if (!hasParents && !spouse && !hasChildren) {
    return <div className="text-muted2 text-[12.5px] py-6 text-center border border-dashed border-line rounded-lg">No family links registered for this citizen.</div>;
  }

  return (
    <div className="flex flex-col items-center gap-1 py-2">
      {hasParents && (
        <>
          <div className="flex items-center gap-3">
            <PersonBox citizenId={father?.related_citizen_id ?? null} nameFallback={father?.related_name_text} onSelect={onSelect} />
            <div className="text-muted2 text-[11px] font-bold">+</div>
            <PersonBox citizenId={mother?.related_citizen_id ?? null} nameFallback={mother?.related_name_text} onSelect={onSelect} />
          </div>
          <div className="w-px h-5 bg-line" />
        </>
      )}

      <div className="flex items-center gap-3">
        <PersonBox citizenId={citizenId} onSelect={onSelect} highlight />
        {spouse && <>
          <div className="text-muted2 text-[11px] font-bold">＋</div>
          <PersonBox citizenId={spouse.related_citizen_id} nameFallback={spouse.related_name_text} onSelect={onSelect} />
        </>}
      </div>

      {hasChildren && (
        <>
          <div className="w-px h-5 bg-line" />
          <div className="flex items-start gap-4 flex-wrap justify-center relative">
            {children.length > 1 && <div className="absolute top-0 left-0 right-0 h-px bg-line" style={{ marginTop: "-1px" }} />}
            {children.map((c) => (
              <div key={c.related_citizen_id || c.related_name_text} className="flex flex-col items-center gap-1">
                <div className="w-px h-4 bg-line" />
                <PersonBox citizenId={c.related_citizen_id} nameFallback={c.related_name_text} onSelect={onSelect} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
