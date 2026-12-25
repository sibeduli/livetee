import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { SelectField } from "@/components/select-field";
import { SubmitButton } from "@/components/submit-button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { DEFAULT_ROLE } from "@/config/roles";
import { generateTemporaryPassword } from "@/lib/temporary-password";
import type { RoleOption } from "@/server/roles";

import { addUserAction } from "../actions";
import { PasswordField } from "./password-field";
import { PasswordResult } from "./password-result";
import { type AddUserValues, addUserSchema } from "./schemas";

export function AddUserForm({ roleOptions }: { roleOptions: RoleOption[] }) {
  const t = useTranslations("Users");
  const [initialPassword] = useState(generateTemporaryPassword);
  const [saved, setSaved] = useState<AddUserValues | null>(null);
  const form = useForm<AddUserValues>({
    resolver: zodResolver(addUserSchema),
    defaultValues: { name: "", email: "", role: DEFAULT_ROLE, password: initialPassword },
  });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const error = await addUserAction(values).catch(() => "failed" as const);
    if (error) form.setError("root", { message: t(`errors.${error}`) });
    else setSaved(values);
  });

  if (saved) return <PasswordResult email={saved.email} password={saved.password} />;

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4">
      <DialogHeader className="pr-10">
        <DialogTitle>{t("add")}</DialogTitle>
        <DialogDescription>{t("addDescription")}</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <FormField control={form.control} name="name" autoComplete="off" label={t("name")} />
        <FormField control={form.control} name="email" type="email" autoComplete="off" label={t("email")} />
        <SelectField
          control={form.control}
          name="role"
          label={t("roleLabel")}
          description={t("roleHelp")}
          options={roleOptions}
        />
        <PasswordField
          control={form.control}
          name="password"
          onGenerate={() => form.setValue("password", generateTemporaryPassword(), { shouldValidate: true })}
        />
        <FieldError>{errors.root?.message}</FieldError>
      </FieldGroup>
      <DialogFooter>
        <SubmitButton pending={isSubmitting}>{t("add")}</SubmitButton>
      </DialogFooter>
    </form>
  );
}
