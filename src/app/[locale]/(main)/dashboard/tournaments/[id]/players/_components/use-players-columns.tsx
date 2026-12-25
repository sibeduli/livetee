import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";

import type { DataTableFeatures } from "@/lib/data-table-features";
import { NONE } from "@/lib/player/schema";
import type { PlayerRow } from "@/server/players";

import { PlayerActions, type PlayerHandlers, useDivisionText, useHandicapText } from "./player-parts";

export function usePlayersColumns({ event, onEdit, onDelete }: PlayerHandlers) {
  const t = useTranslations("Players");
  const getDivisionText = useDivisionText(event);
  const getHandicapText = useHandicapText();

  const columns: ColumnDef<DataTableFeatures, PlayerRow>[] = [
    {
      id: "search",
      accessorFn: ({ values }) => `${values.name} ${values.teamName}`,
      filterFn: "includesString",
    },
    {
      id: "name",
      accessorFn: ({ values }) => values.name,
      header: t("name"),
      cell: ({ row }) => <span className="font-medium">{row.original.values.name}</span>,
    },
    {
      id: "handicap",
      accessorFn: ({ values }) => values.handicap,
      header: t("handicap"),
      cell: ({ row }) => getHandicapText(row.original) || "–",
    },
    {
      id: "gender",
      accessorFn: ({ values }) => values.gender,
      header: t("gender"),
      cell: ({ row }) => (row.original.values.gender === "none" ? "–" : t(`genders.${row.original.values.gender}`)),
    },
    {
      id: "division",
      accessorFn: ({ divisionName }) => divisionName ?? "",
      header: t("division"),
      filterFn: "equalsString",
      cell: ({ row }) => getDivisionText(row.original),
    },
    {
      id: "tee",
      accessorFn: ({ values }) => values.teeName,
      header: t("tee"),
      cell: ({ row }) => (row.original.values.teeName === NONE ? "–" : row.original.values.teeName),
    },
    {
      id: "team",
      accessorFn: ({ values }) => values.teamName,
      header: t("team"),
      cell: ({ row }) => row.original.values.teamName || "–",
    },
    {
      id: "actions",
      header: () => <span className="sr-only">{t("actions")}</span>,
      cell: ({ row }) => (
        <div className="text-right">
          <PlayerActions player={row.original} onEdit={onEdit} onDelete={onDelete} />
        </div>
      ),
    },
  ];
  return columns;
}
