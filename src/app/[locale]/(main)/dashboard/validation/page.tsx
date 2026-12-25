import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { TournamentStatus } from "@/components/tournament-status";
import { Button } from "@/components/ui/button";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { requirePageAccess } from "@/server/session";
import { listTournamentsToValidate } from "@/server/validation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ScoreCheck");
  return { title: t("title") };
}

export default async function Page() {
  await requirePageAccess("validation");
  const t = await getTranslations("ScoreCheck");
  const tournaments = listTournamentsToValidate();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      {tournaments.length === 0 ? (
        <EmptyState icon={ShieldCheck} title={t("emptyTitle")} description={t("emptyDescription")} className="border" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tournaments.map(({ id, name, status }) => (
            <Card key={id}>
              <CardHeader className="flex-1 gap-3 wrap-anywhere">
                <TournamentStatus status={status} />
                <CardTitle className="text-lg">{name}</CardTitle>
              </CardHeader>
              <CardFooter className="flex-wrap gap-2">
                <Button asChild>
                  <Link prefetch={false} href={`/dashboard/validation/${id}`}>
                    {t("checkCards")}
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link prefetch={false} href={`/dashboard/validation/${id}/winners`}>
                    {t("winners")}
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
