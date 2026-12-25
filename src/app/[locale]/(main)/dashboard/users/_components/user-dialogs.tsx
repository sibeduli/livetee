import { useTranslations } from "next-intl";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { RoleOption } from "@/server/roles";
import type { UserRow } from "@/server/users";

import { AddUserForm } from "./add-user-form";
import { RoleForm } from "./role-form";
import { TemporaryPasswordForm } from "./temporary-password-form";

export type OpenDialog = { type: "add" } | { type: "role" | "password" | "deactivate"; user: UserRow };

interface UserDialogsProps {
  dialog: OpenDialog | null;
  roleOptions: RoleOption[];
  onClose: () => void;
  onDeactivate: (user: UserRow) => Promise<void>;
}

export function UserDialogs({ dialog, roleOptions, onClose, onDeactivate }: UserDialogsProps) {
  const t = useTranslations("Users");
  if (!dialog) return null;

  if (dialog.type === "deactivate") {
    return (
      <ConfirmDialog
        title={t("deactivateTitle", { name: dialog.user.name })}
        description={t("deactivateDescription")}
        confirmLabel={t("deactivate")}
        onConfirm={() => onDeactivate(dialog.user)}
        onClose={onClose}
      />
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent onInteractOutside={(event) => event.preventDefault()}>
        {dialog.type === "add" && <AddUserForm roleOptions={roleOptions} />}
        {dialog.type === "role" && <RoleForm user={dialog.user} roleOptions={roleOptions} onClose={onClose} />}
        {dialog.type === "password" && <TemporaryPasswordForm user={dialog.user} />}
      </DialogContent>
    </Dialog>
  );
}
