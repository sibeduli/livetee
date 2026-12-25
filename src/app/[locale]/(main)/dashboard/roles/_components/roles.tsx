"use client";

import { useState } from "react";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageHeader } from "@/components/page-header";
import { RefreshButton } from "@/components/refresh-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { RoleRow } from "@/server/roles";

import { deleteRoleAction } from "../actions";
import { RoleCard } from "./role-card";
import { RoleForm } from "./role-form";

type OpenDialog = { type: "form"; role: RoleRow | null } | { type: "delete"; role: RoleRow };

export function Roles({ roles }: { roles: RoleRow[] }) {
  const t = useTranslations("Roles");
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const close = () => setDialog(null);

  const onDelete = async (role: RoleRow) => {
    const error = await deleteRoleAction(role.id).catch(() => "failed" as const);
    close();
    if (error) toast.error(t(`errors.${error}`));
    else toast.success(t("deleted", { name: role.name }));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title={t("title")} description={t("description")} />
        <div className="flex flex-wrap gap-2">
          <RefreshButton />
          <Button onClick={() => setDialog({ type: "form", role: null })}>
            <Plus data-icon="inline-start" />
            {t("add")}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {roles.map((role) => (
          <RoleCard
            key={role.id}
            role={role}
            onEdit={() => setDialog({ type: "form", role })}
            onDelete={() => setDialog({ type: "delete", role })}
          />
        ))}
      </div>

      {dialog?.type === "form" && (
        <Dialog open onOpenChange={(open) => !open && close()}>
          <DialogContent onInteractOutside={(event) => event.preventDefault()}>
            <RoleForm role={dialog.role} onClose={close} />
          </DialogContent>
        </Dialog>
      )}
      {dialog?.type === "delete" && (
        <ConfirmDialog
          title={t("deleteTitle", { name: dialog.role.name })}
          description={t("deleteDescription")}
          confirmLabel={t("delete")}
          onConfirm={() => onDelete(dialog.role)}
          onClose={close}
        />
      )}
    </div>
  );
}
