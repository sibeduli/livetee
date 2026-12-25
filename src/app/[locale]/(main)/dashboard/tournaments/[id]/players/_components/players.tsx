"use client";

import { useState } from "react";

import { type ColumnFiltersState, type PaginationState, useTable } from "@tanstack/react-table";
import { ArrowLeft, ClipboardPaste, Plus, Search, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable } from "@/components/data-table";
import { DataTablePagination } from "@/components/data-table-pagination";
import { EmptyState } from "@/components/empty-state";
import { FilterSelect } from "@/components/filter-select";
import { PageHeader } from "@/components/page-header";
import { RefreshButton } from "@/components/refresh-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Link } from "@/i18n/navigation";
import { dataTableFeatures } from "@/lib/data-table-features";
import type { PlayerRow, PlayersData } from "@/server/players";

import { deletePlayerAction } from "../actions";
import { ImportForm } from "./import-form";
import { PlayerForm } from "./player-form";
import { PlayersGrid } from "./players-grid";
import { usePlayersColumns } from "./use-players-columns";

type OpenDialog =
  { type: "form"; player: PlayerRow | null } | { type: "import" } | { type: "delete"; player: PlayerRow };

export function Players({ event, divisions, teeNames, players }: PlayersData) {
  const t = useTranslations("Players");
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 20 });
  const close = () => setDialog(null);
  const onEdit = (player: PlayerRow) => setDialog({ type: "form", player });
  const onDelete = (player: PlayerRow) => setDialog({ type: "delete", player });

  const table = useTable({
    features: dataTableFeatures,
    data: players,
    columns: usePlayersColumns({ event, onEdit, onDelete }),
    state: { columnFilters, columnVisibility: { search: false, team: event.isScramble }, pagination },
    getRowId: (row) => row.id,
    autoResetPageIndex: false,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
  });

  const getFilter = (id: string) => columnFilters.find((filter) => filter.id === id)?.value as string | undefined;
  const setFilter = (id: string, value: string | undefined) => {
    table.getColumn(id)?.setFilterValue(value);
    table.setPageIndex(0);
  };

  const confirmDelete = async ({ id, values }: PlayerRow) => {
    const error = await deletePlayerAction(event.id, id).catch(() => "failed" as const);
    close();
    if (error) toast.error(t(error));
    else toast.success(t("deleted", { name: values.name }));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Button asChild variant="ghost">
          <Link href="/dashboard/tournaments">
            <ArrowLeft data-icon="inline-start" />
            {t("back")}
          </Link>
        </Button>
        <div className="flex w-full flex-wrap items-start justify-between gap-4">
          <PageHeader title={`${t("title")}: ${event.name}`} description={t("count", { count: players.length })} />
          <div className="flex flex-wrap gap-2">
            <RefreshButton />
            <Button variant="outline" onClick={() => setDialog({ type: "import" })}>
              <ClipboardPaste data-icon="inline-start" />
              {t("import")}
            </Button>
            <Button onClick={() => setDialog({ type: "form", player: null })}>
              <Plus data-icon="inline-start" />
              {t("add")}
            </Button>
          </div>
        </div>
      </div>

      {players.length === 0 ? (
        <EmptyState icon={Users} title={t("emptyTitle")} description={t("emptyDescription")} className="border" />
      ) : (
        <Card>
          <CardContent className="@container flex flex-col gap-4 px-0">
            <div className="flex flex-wrap items-center gap-3 px-4">
              <InputGroup className="md:w-72">
                <InputGroupAddon>
                  <Search />
                </InputGroupAddon>
                <InputGroupInput
                  type="search"
                  aria-label={t("search")}
                  placeholder={t("search")}
                  value={getFilter("search") ?? ""}
                  onChange={(change) => setFilter("search", change.target.value || undefined)}
                />
              </InputGroup>
              {divisions.length > 0 && (
                <FilterSelect
                  label={t("division")}
                  value={getFilter("division")}
                  options={divisions.map(({ name }) => ({ value: name, label: name }))}
                  onChange={(value) => setFilter("division", value)}
                />
              )}
            </div>
            {table.getRowModel().rows.length ? (
              <>
                <div className="hidden @3xl:block">
                  <DataTable table={table} />
                </div>
                <div className="@3xl:hidden">
                  <PlayersGrid table={table} event={event} onEdit={onEdit} onDelete={onDelete} />
                </div>
              </>
            ) : (
              <EmptyState icon={Search} title={t("notFoundTitle")} description={t("notFoundDescription")} />
            )}
            <DataTablePagination table={table} />
          </CardContent>
        </Card>
      )}

      {dialog && dialog.type !== "delete" && (
        <Dialog open onOpenChange={(open) => !open && close()}>
          <DialogContent onInteractOutside={(outside) => outside.preventDefault()}>
            {dialog.type === "import" ? (
              <ImportForm
                event={event}
                context={{ divisions, teeNames, existingNames: players.map((player) => player.values.name) }}
                onClose={close}
              />
            ) : (
              <PlayerForm
                event={event}
                divisions={divisions}
                teeNames={teeNames}
                player={dialog.player}
                teamNames={[...new Set(players.flatMap((player) => player.values.teamName || []))]}
                onClose={close}
              />
            )}
          </DialogContent>
        </Dialog>
      )}
      {dialog?.type === "delete" && (
        <ConfirmDialog
          title={t("deleteTitle", { name: dialog.player.values.name })}
          description={t("deleteDescription")}
          confirmLabel={t("delete")}
          onConfirm={() => confirmDelete(dialog.player)}
          onClose={close}
        />
      )}
    </div>
  );
}
