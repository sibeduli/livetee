import type { ReactTable } from "@tanstack/react-table";
import { useTranslations } from "next-intl";

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DataTableFeatures } from "@/lib/data-table-features";
import type { UserRow } from "@/server/users";

import { type OnUserAction, StatusBadge, UserActions } from "./user-parts";

interface UsersGridProps {
  table: ReactTable<DataTableFeatures, UserRow>;
  onAction: OnUserAction;
}

export function UsersGrid({ table, onAction }: UsersGridProps) {
  const t = useTranslations("Users.role");

  return (
    <div className="grid gap-4 px-4 @xl:grid-cols-2">
      {table.getRowModel().rows.map(({ id, original: user }) => (
        <Card key={id}>
          <CardHeader className="wrap-anywhere">
            <CardTitle>{user.name}</CardTitle>
            <CardDescription className="text-base">{user.email}</CardDescription>
            <CardAction>
              <UserActions user={user} onAction={onAction} />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-2">
            {t(user.role)}
            <StatusBadge status={user.status} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
