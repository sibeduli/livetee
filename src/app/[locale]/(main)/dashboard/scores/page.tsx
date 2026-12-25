import { Trophy } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { listRunningTournaments } from "@/server/score-entry";
import { requirePageAccess } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Scores");
  return { title: t("title") };
}

export default async function Page() {
  await requirePageAccess("scores");
  const t = await getTranslations("Scores");
  const tournaments = listRunningTournaments();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      {tournaments.length === 0 ? (
        <EmptyState icon={Trophy} title={t("emptyTitle")} description={t("emptyDescription")} className="border" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tournaments.map(({ id, name }) => (
            <Card key={id}>
              <CardHeader className="flex-1 wrap-anywhere">
                <CardTitle className="text-lg">{name}</CardTitle>
              </CardHeader>
              <CardFooter>
                <Button asChild>
                  <Link prefetch={false} href={`/dashboard/scores/${id}`}>
                    {t("chooseFlight")}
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
