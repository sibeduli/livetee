import { ArrowRightLeft, MoreHorizontal, Pencil, Trash2, UserMinus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useGroupName } from "@/hooks/use-group-name";
import type { GroupRow, UnitRow } from "@/server/groups";

import { UnitText } from "./unit-text";

interface GroupCardProps {
  group: GroupRow;
  onEdit: () => void;
  onDelete: () => void;
  onMove: (unit: UnitRow) => void;
  onTakeOut: (unit: UnitRow) => void;
}

export function GroupCard({ group, onEdit, onDelete, onMove, onTakeOut }: GroupCardProps) {
  const t = useTranslations("Groups");
  const name = useGroupName()(group);
  const playerCount = group.units.reduce((total, unit) => total + unit.playerIds.length, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-semibold">{name}</CardTitle>
        <CardDescription className="text-base">{t("playerCount", { count: playerCount })}</CardDescription>
        <CardAction>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={t("openGroupActions", { name })}>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-auto">
              <DropdownMenuItem onSelect={onEdit}>
                <Pencil />
                {t("edit")}
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                <Trash2 />
                {t("delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <CardContent>
        {group.units.length === 0 && <p className="text-muted-foreground">{t("emptyGroup")}</p>}
        <ul>
          {group.units.map((unit) => (
            <li key={unit.id} className="flex items-center gap-2 border-t py-1">
              <UnitText unit={unit} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label={t("openUnitActions", { name: unit.name })}>
                    <ArrowRightLeft />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-auto">
                  <DropdownMenuItem onSelect={() => onMove(unit)}>
                    <ArrowRightLeft />
                    {t("move")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onTakeOut(unit)}>
                    <UserMinus />
                    {t("takeOut")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
