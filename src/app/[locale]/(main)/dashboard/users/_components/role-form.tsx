import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { SelectField } from "@/components/select-field";
import { SubmitButton } from "@/components/submit-button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import type { RoleOption } from "@/server/roles";
import type { UserRow } from "@/server/users";

import { setRoleAction } from "../actions";
import { type RoleValues, roleSchema } from "./schemas";

export function RoleForm({
  user,
  roleOptions,
  onClose,
}: {
  user: UserRow;
  roleOptions: RoleOption[];
  onClose: () => void;
}) {
  const t = useTranslations("Users");
  const form = useForm<RoleValues>({ resolver: zodResolver(roleSchema), defaultValues: { role: user.role } });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const error = await setRoleAction(user.id, values).catch(() => "failed" as const);
    if (error) {
      form.setError("root", { message: t(`errors.${error}`) });
      return;
    }
    toast.success(t("roleChanged", { name: user.name }));
    onClose();
  });

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4">
      <DialogHeader className="pr-10">
        <DialogTitle>{t("changeRole")}</DialogTitle>
        <DialogDescription>{user.name}</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <SelectField
          control={form.control}
          name="role"
          label={t("roleLabel")}
          description={t("roleHelp")}
          options={roleOptions}
        />
        <FieldError>{errors.root?.message}</FieldError>
      </FieldGroup>
      <DialogFooter>
        <SubmitButton pending={isSubmitting}>{t("save")}</SubmitButton>
      </DialogFooter>
    </form>
  );
}
