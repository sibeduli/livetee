import { useTranslations } from "next-intl";

import type { UnitRow } from "@/server/groups";

/** The name, with the team members or the division below it. */
export function UnitText({ unit }: { unit: UnitRow }) {
  const t = useTranslations("Groups");
  const details = [
    unit.isTeam && unit.members.join(", "),
    unit.divisionName && t("division", { name: unit.divisionName }),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="min-w-0 flex-1 wrap-anywhere">
      <p className="font-medium">{unit.name}</p>
      {details && <p className="text-muted-foreground text-sm">{details}</p>}
    </div>
  );
}
