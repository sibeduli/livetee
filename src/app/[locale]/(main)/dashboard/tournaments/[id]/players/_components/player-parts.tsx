import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PlayerRow, PlayersData } from "@/server/players";

export interface PlayerHandlers {
  event: PlayersData["event"];
  onEdit: (player: PlayerRow) => void;
  onDelete: (player: PlayerRow) => void;
}

/** Indonesian writes 12,4 where English writes 12.4. */
export function useHandicapText() {
  const separator = useLocale() === "id" ? "," : ".";
  return ({ values }: PlayerRow) => values.handicap.replace(".", separator);
}

/** Explains why a division is still empty when it is only known after the round. */
export function useDivisionText(event: PlayersData["event"]) {
  const t = useTranslations("Players");
  const emptyText = t(event.isDivisionLater ? "divisionLater" : "divisionNone");
  return (player: PlayerRow) => player.divisionName ?? emptyText;
}

interface PlayerActionsProps extends Omit<PlayerHandlers, "event"> {
  player: PlayerRow;
}

export function PlayerActions({ player, onEdit, onDelete }: PlayerActionsProps) {
  const t = useTranslations("Players");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("openActions", { name: player.values.name })}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto">
        <DropdownMenuItem onSelect={() => onEdit(player)}>
          <Pencil />
          {t("edit")}
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(player)}>
          <Trash2 />
          {t("delete")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
