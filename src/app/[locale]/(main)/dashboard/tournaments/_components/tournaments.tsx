"use client";

import { useState } from "react";

import { Plus, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { RefreshButton } from "@/components/refresh-button";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { TournamentRow } from "@/server/tournaments";

import { deleteTournamentAction } from "../actions";
import { TournamentCard } from "./tournament-card";

export function Tournaments({ tournaments }: { tournaments: TournamentRow[] }) {
  const t = useTranslations("Tournaments");
  const [toDelete, setToDelete] = useState<TournamentRow | null>(null);

  const onDelete = async ({ id, name }: TournamentRow) => {
    const isDeleted = await deleteTournamentAction(id).catch(() => false);
    setToDelete(null);
    if (isDeleted) toast.success(t("deleted", { name }));
    else toast.error(t("failed"));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title={t("title")} description={t("description")} />
        <div className="flex flex-wrap gap-2">
          <RefreshButton />
          <Button asChild>
            <Link href="/dashboard/tournaments/new">
              <Plus data-icon="inline-start" />
              {t("add")}
            </Link>
          </Button>
        </div>
      </div>

      {tournaments.length === 0 ? (
        <EmptyState icon={Trophy} title={t("emptyTitle")} description={t("emptyDescription")} className="border" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tournaments.map((tournament) => (
            <TournamentCard key={tournament.id} tournament={tournament} onDelete={() => setToDelete(tournament)} />
          ))}
        </div>
      )}

      {toDelete && (
        <ConfirmDialog
          title={t("deleteTitle", { name: toDelete.name })}
          description={t("deleteDescription")}
          confirmLabel={t("delete")}
          onConfirm={() => onDelete(toDelete)}
          onClose={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
