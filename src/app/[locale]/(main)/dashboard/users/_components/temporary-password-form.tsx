import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import { SubmitButton } from "@/components/submit-button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { generateTemporaryPassword } from "@/lib/temporary-password";
import type { UserRow } from "@/server/users";

import { setTemporaryPasswordAction } from "../actions";
import { PasswordField } from "./password-field";
import { PasswordResult } from "./password-result";
import { type TemporaryPasswordValues, temporaryPasswordSchema } from "./schemas";

export function TemporaryPasswordForm({ user }: { user: UserRow }) {
  const t = useTranslations("Users");
  const [initialPassword] = useState(generateTemporaryPassword);
  const [savedPassword, setSavedPassword] = useState<string | null>(null);
  const form = useForm<TemporaryPasswordValues>({
    resolver: zodResolver(temporaryPasswordSchema),
    defaultValues: { password: initialPassword },
  });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const error = await setTemporaryPasswordAction(user.id, values).catch(() => "failed" as const);
    if (error) form.setError("root", { message: t(`errors.${error}`) });
    else setSavedPassword(values.password);
  });

  if (savedPassword) return <PasswordResult email={user.email} password={savedPassword} />;

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4">
      <DialogHeader className="pr-10">
        <DialogTitle>{t("password.title")}</DialogTitle>
        <DialogDescription>{t("password.description", { name: user.name })}</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <PasswordField
          control={form.control}
          name="password"
          onGenerate={() => form.setValue("password", generateTemporaryPassword(), { shouldValidate: true })}
        />
        <FieldError>{errors.root?.message}</FieldError>
      </FieldGroup>
      <DialogFooter>
        <SubmitButton pending={isSubmitting}>{t("password.save")}</SubmitButton>
      </DialogFooter>
    </form>
  );
}
