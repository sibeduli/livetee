import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { UnitRow } from "@/server/groups";

import { UnitText } from "./unit-text";

export function WaitingList({ units, onMove }: { units: UnitRow[]; onMove: (unit: UnitRow) => void }) {
  const t = useTranslations("Groups");
  if (units.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{t("waitingTitle", { count: units.length })}</CardTitle>
        <CardDescription className="text-base">{t("waitingDescription")}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid max-h-96 gap-x-6 overflow-y-auto md:grid-cols-2 xl:grid-cols-3">
          {units.map((unit) => (
            <li key={unit.id} className="flex items-center gap-2 border-b py-1">
              <UnitText unit={unit} />
              <Button variant="ghost" aria-label={t("placeName", { name: unit.name })} onClick={() => onMove(unit)}>
                {t("place")}
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
