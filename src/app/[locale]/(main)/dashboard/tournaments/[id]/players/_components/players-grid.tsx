import type { ReactTable } from "@tanstack/react-table";
import { useTranslations } from "next-intl";

import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DataTableFeatures } from "@/lib/data-table-features";
import { NONE } from "@/lib/player/schema";
import type { PlayerRow } from "@/server/players";

import { PlayerActions, type PlayerHandlers, useDivisionText, useHandicapText } from "./player-parts";

interface PlayersGridProps extends PlayerHandlers {
  table: ReactTable<DataTableFeatures, PlayerRow>;
}

export function PlayersGrid({ table, event, onEdit, onDelete }: PlayersGridProps) {
  const t = useTranslations("Players");
  const getDivisionText = useDivisionText(event);
  const getHandicapText = useHandicapText();

  return (
    <div className="grid gap-3 px-4 @xl:grid-cols-2">
      {table.getRowModel().rows.map(({ id, original: player }) => {
        const { name, teeName, teamName } = player.values;
        const handicap = getHandicapText(player);
        const details = [
          handicap && `${t("handicap")} ${handicap}`,
          `${t("division")}: ${getDivisionText(player)}`,
          teeName !== NONE && `${t("tee")} ${teeName}`,
          event.isScramble && teamName && `${t("team")} ${teamName}`,
        ];
        return (
          <Card key={id}>
            <CardHeader className="wrap-anywhere">
              <CardTitle>{name}</CardTitle>
              <CardDescription className="text-base">{details.filter(Boolean).join(" · ")}</CardDescription>
              <CardAction>
                <PlayerActions player={player} onEdit={onEdit} onDelete={onDelete} />
              </CardAction>
            </CardHeader>
          </Card>
        );
      })}
    </div>
  );
}
