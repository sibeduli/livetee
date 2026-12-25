import { Pencil, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { pages } from "@/config/navigation";
import { ADMIN_ROLE, DEFAULT_ROLE } from "@/config/roles";
import type { RoleRow } from "@/server/roles";

interface RoleCardProps {
  role: RoleRow;
  onEdit: () => void;
  onDelete: () => void;
}

export function RoleCard({ role, onEdit, onDelete }: RoleCardProps) {
  const t = useTranslations("Roles");
  const tNavigation = useTranslations("Navigation");
  const viewable = pages.filter((page) => role.pages.includes(page.id));

  return (
    <Card>
      <CardHeader className="wrap-anywhere">
        <CardTitle className="text-lg">{role.name}</CardTitle>
        <CardDescription className="text-base">{t("users", { count: role.users })}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-wrap content-start gap-2">
        {role.id === ADMIN_ROLE && <Badge variant="secondary">{t("allPages")}</Badge>}
        {role.id !== ADMIN_ROLE &&
          viewable.map((page) => (
            <Badge key={page.id} variant="outline">
              <page.icon aria-hidden />
              {tNavigation(page.titleKey)}
            </Badge>
          ))}
        {viewable.length === 0 && <span className="text-muted-foreground">{t("noPages")}</span>}
      </CardContent>
      {role.id !== ADMIN_ROLE && (
        <CardFooter className="flex-wrap gap-2">
          <Button variant="outline" onClick={onEdit}>
            <Pencil data-icon="inline-start" />
            {t("edit")}
          </Button>
          {role.id !== DEFAULT_ROLE && (
            <Button variant="destructive" onClick={onDelete}>
              <Trash2 data-icon="inline-start" />
              {t("delete")}
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
