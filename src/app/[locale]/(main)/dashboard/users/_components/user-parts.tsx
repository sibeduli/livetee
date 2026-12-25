import { CircleCheck, CircleSlash, Clock, KeyRound, MoreHorizontal, ShieldCheck, UserCheck, UserX } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { UserRow } from "@/server/users";

export type UserAction = "role" | "password" | "deactivate" | "activate";
export type OnUserAction = (action: UserAction, user: UserRow) => void;

const STATUS_STYLES = {
  active: { icon: CircleCheck, variant: "outline" },
  waiting: { icon: Clock, variant: "secondary" },
  inactive: { icon: CircleSlash, variant: "destructive" },
} as const;

export function StatusBadge({ status }: { status: UserRow["status"] }) {
  const t = useTranslations("Users.status");
  const { icon: Icon, variant } = STATUS_STYLES[status];

  return (
    <Badge variant={variant}>
      <Icon aria-hidden />
      {t(status)}
    </Badge>
  );
}

export function UserActions({ user, onAction }: { user: UserRow; onAction: OnUserAction }) {
  const t = useTranslations("Users");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("openActions", { name: user.name })}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto">
        <DropdownMenuItem onSelect={() => onAction("role", user)}>
          <ShieldCheck />
          {t("changeRole")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onAction("password", user)}>
          <KeyRound />
          {t("password.title")}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {user.status === "inactive" ? (
          <DropdownMenuItem onSelect={() => onAction("activate", user)}>
            <UserCheck />
            {t("activate")}
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem variant="destructive" onSelect={() => onAction("deactivate", user)}>
            <UserX />
            {t("deactivate")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
