import { ChevronRight, Trophy } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { TournamentDates } from "@/components/tournament-dates";
import { TournamentStatus } from "@/components/tournament-status";
import { Link } from "@/i18n/navigation";
import { listPublicTournaments } from "@/server/leaderboard";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Leaderboard");
  return { title: t("title") };
}

export default async function Page() {
  const t = await getTranslations("Leaderboard");
  const tournaments = listPublicTournaments();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      {tournaments.length === 0 ? (
        <EmptyState icon={Trophy} title={t("emptyTitle")} description={t("emptyDescription")} className="border" />
      ) : (
        <ul className="flex flex-col gap-3">
          {tournaments.map(({ id, name, status, dates }) => (
            <li key={id}>
              <Link
                prefetch={false}
                href={`/leaderboard/${id}`}
                className="bg-card hover:bg-muted focus-visible:ring-ring flex items-center gap-3 rounded-xl border p-4 outline-none focus-visible:ring-2"
              >
                <div className="flex min-w-0 flex-1 flex-col items-start gap-2 wrap-anywhere">
                  <TournamentStatus status={status} />
                  <h2 className="text-lg font-semibold">{name}</h2>
                  <TournamentDates dates={dates} />
                </div>
                <ChevronRight aria-hidden className="size-5 shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
