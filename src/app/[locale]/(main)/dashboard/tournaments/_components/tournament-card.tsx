import { Flag, LayoutGrid, Pencil, Trash2, Trophy, Users } from "lucide-react";
import { useTranslations } from "next-intl";

import { TournamentDates } from "@/components/tournament-dates";
import { TournamentStatus } from "@/components/tournament-status";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import type { TournamentRow } from "@/server/tournaments";

export function TournamentCard({ tournament, onDelete }: { tournament: TournamentRow; onDelete: () => void }) {
  const t = useTranslations("Tournaments");
  const { playType, scrambleLabel } = tournament;

  return (
    <Card>
      <CardHeader className="gap-3 wrap-anywhere">
        <TournamentStatus status={tournament.status} />
        <CardTitle className="text-lg">{tournament.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2">
        <TournamentDates dates={tournament.dates} />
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
        {tournament.status !== "draft" && (
          <Button asChild variant="outline">
            <Link prefetch={false} href={`/leaderboard/${tournament.id}`}>
              <Trophy data-icon="inline-start" />
              {t("leaderboard")}
            </Link>
          </Button>
        )}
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
