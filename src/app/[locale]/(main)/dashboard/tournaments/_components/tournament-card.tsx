import {
  CalendarDays,
  CircleCheck,
  CirclePlay,
  DoorOpen,
  Flag,
  LayoutGrid,
  Pencil,
  PencilLine,
  Trash2,
  Users,
} from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import type { TournamentRow } from "@/server/tournaments";

const STATUS_STYLES = {
  draft: { icon: PencilLine, variant: "secondary" },
  open: { icon: DoorOpen, variant: "outline" },
  running: { icon: CirclePlay, variant: "default" },
  finished: { icon: CircleCheck, variant: "outline" },
} as const;

export function TournamentCard({ tournament, onDelete }: { tournament: TournamentRow; onDelete: () => void }) {
  const t = useTranslations("Tournaments");
  const format = useFormatter();
  const { icon: StatusIcon, variant } = STATUS_STYLES[tournament.status];
  const { playType, scrambleLabel } = tournament;

  // A calendar date has no time zone, so it is shown exactly as it was entered.
  const formatDate = (date: string) =>
    format.dateTime(new Date(`${date}T00:00:00Z`), { dateStyle: "medium", timeZone: "UTC" });
  const firstDate = tournament.dates[0];
  const lastDate = tournament.dates.at(-1);

  return (
    <Card>
      <CardHeader className="gap-3 wrap-anywhere">
        <Badge variant={variant}>
          <StatusIcon aria-hidden />
          {t(`statuses.${tournament.status}`)}
        </Badge>
        <CardTitle className="text-lg">{tournament.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2">
        <p className="flex items-center gap-2">
          <CalendarDays aria-hidden className="text-muted-foreground size-5 shrink-0" />
          {firstDate && formatDate(firstDate)}
          {lastDate && lastDate !== firstDate && ` – ${formatDate(lastDate)}`}
        </p>
        <p className="flex items-center gap-2">
          <Flag aria-hidden className="text-muted-foreground size-5 shrink-0" />
          {t(`playTypes.${playType}`)}
          {scrambleLabel !== "none" && ` (${t(`scrambleLabels.${scrambleLabel}`)})`}
        </p>
        <p className="text-muted-foreground">{t("divisionCount", { count: tournament.divisionCount })}</p>
      </CardContent>
      <CardFooter className="flex-wrap gap-2">
        <Button asChild>
          <Link prefetch={false} href={`/dashboard/tournaments/${tournament.id}/players`}>
            <Users data-icon="inline-start" />
            {t("players", { count: tournament.playerCount })}
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link prefetch={false} href={`/dashboard/tournaments/${tournament.id}/groups`}>
            <LayoutGrid data-icon="inline-start" />
            {t("groups")}
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link prefetch={false} href={`/dashboard/tournaments/${tournament.id}`}>
            <Pencil data-icon="inline-start" />
            {t("edit")}
          </Link>
        </Button>
        {tournament.status === "draft" && (
          <Button variant="destructive" onClick={onDelete}>
            <Trash2 data-icon="inline-start" />
            {t("delete")}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
