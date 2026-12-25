import { useFormatter, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { GroupsData } from "@/server/groups";

interface RoundTabsProps extends Pick<GroupsData, "rounds" | "roundId"> {
  tournamentId: string;
}

export function RoundTabs({ tournamentId, rounds, roundId }: RoundTabsProps) {
  const t = useTranslations("Groups");
  const format = useFormatter();

  return (
    <nav aria-label={t("rounds")} className="flex flex-wrap gap-2">
      {rounds.map(({ id, date }, index) => (
        <Button key={id} asChild variant={id === roundId ? "default" : "outline"}>
          <Link
            href={`/dashboard/tournaments/${tournamentId}/groups?round=${id}`}
            aria-current={id === roundId ? "page" : undefined}
          >
            {t("round", { number: index + 1 })},{" "}
            {format.dateTime(new Date(`${date}T00:00:00Z`), { day: "numeric", month: "short", timeZone: "UTC" })}
          </Link>
        </Button>
      ))}
    </nav>
  );
}
