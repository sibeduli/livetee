"use client";

import { useState } from "react";

import { type ColumnFiltersState, type PaginationState, useTable } from "@tanstack/react-table";
import { Plus, Search, SearchX } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { DataTable } from "@/components/data-table";
import { DataTablePagination } from "@/components/data-table-pagination";
import { EmptyState } from "@/components/empty-state";
import { FilterSelect } from "@/components/filter-select";
import { PageHeader } from "@/components/page-header";
import { RefreshButton } from "@/components/refresh-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { dataTableFeatures } from "@/lib/data-table-features";
import type { RoleOption } from "@/server/roles";
import type { UserRow } from "@/server/users";

import { setActiveAction } from "../actions";
import { useUsersColumns } from "./use-users-columns";
import { type OpenDialog, UserDialogs } from "./user-dialogs";
import type { OnUserAction } from "./user-parts";
import { UsersGrid } from "./users-grid";

const STATUSES = ["active", "waiting", "inactive"] as const;

export function Users({ users, roleOptions }: { users: UserRow[]; roleOptions: RoleOption[] }) {
  const t = useTranslations("Users");
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 20 });

  const setActive = async (user: UserRow, active: boolean) => {
    const error = await setActiveAction(user.id, active).catch(() => "failed" as const);
    setDialog(null);
    if (error) toast.error(t(`errors.${error}`));
    else toast.success(t(active ? "activated" : "deactivated", { name: user.name }));
  };

  const onAction: OnUserAction = (type, user) => {
    if (type === "activate") void setActive(user, true);
    else setDialog({ type, user });
  };

  const table = useTable({
    features: dataTableFeatures,
    data: users,
    columns: useUsersColumns(onAction),
    state: { columnFilters, columnVisibility: { search: false }, pagination },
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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title={t("title")} description={t("description")} />
        <div className="flex flex-wrap gap-2">
          <RefreshButton />
          <Button onClick={() => setDialog({ type: "add" })}>
            <Plus data-icon="inline-start" />
            {t("add")}
          </Button>
        </div>
      </div>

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
                onChange={(event) => setFilter("search", event.target.value || undefined)}
              />
            </InputGroup>
            <FilterSelect
              label={t("roleLabel")}
              value={getFilter("role")}
              options={roleOptions}
              onChange={(value) => setFilter("role", value)}
            />
            <FilterSelect
              label={t("statusLabel")}
              value={getFilter("status")}
              options={STATUSES.map((status) => ({ value: status, label: t(`status.${status}`) }))}
              onChange={(value) => setFilter("status", value)}
            />
          </div>

          {table.getRowModel().rows.length ? (
            <>
              <div className="hidden @3xl:block">
                <DataTable table={table} />
              </div>
              <div className="@3xl:hidden">
                <UsersGrid table={table} onAction={onAction} />
              </div>
            </>
          ) : (
            <EmptyState icon={SearchX} title={t("emptyTitle")} description={t("emptyDescription")} />
          )}
          <DataTablePagination table={table} />
        </CardContent>
      </Card>

      <UserDialogs
        dialog={dialog}
        roleOptions={roleOptions}
        onClose={() => setDialog(null)}
        onDeactivate={(user) => setActive(user, false)}
      />
    </div>
  );
}
