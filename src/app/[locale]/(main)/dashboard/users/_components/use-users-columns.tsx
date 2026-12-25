import type { ColumnDef } from "@tanstack/react-table";
import { useFormatter, useTranslations } from "next-intl";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { DataTableFeatures } from "@/lib/data-table-features";
import { getInitials } from "@/lib/utils";
import type { UserRow } from "@/server/users";

import { type OnUserAction, StatusBadge, UserActions } from "./user-parts";

export function useUsersColumns(onAction: OnUserAction): ColumnDef<DataTableFeatures, UserRow>[] {
  const t = useTranslations("Users");
  const format = useFormatter();

  return [
    {
      id: "search",
      accessorFn: (row) => `${row.name} ${row.email}`,
      filterFn: "includesString",
    },
    {
      accessorKey: "name",
      header: t("user"),
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="font-medium">{row.original.name}</div>
            <div className="text-muted-foreground">{row.original.email}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: t("roleLabel"),
      filterFn: "equalsString",
      cell: ({ row }) => t(`role.${row.original.role}`),
    },
    {
      accessorKey: "status",
      header: t("statusLabel"),
      filterFn: "equalsString",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "createdAt",
      header: t("joined"),
      cell: ({ row }) => format.dateTime(row.original.createdAt, { dateStyle: "medium" }),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">{t("actions")}</span>,
      cell: ({ row }) => (
        <div className="text-right">
          <UserActions user={row.original} onAction={onAction} />
        </div>
      ),
    },
  ];
}
