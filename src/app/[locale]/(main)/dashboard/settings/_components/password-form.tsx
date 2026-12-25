"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormField } from "@/components/form-field";
import { SubmitButton } from "@/components/submit-button";
import { FieldError, FieldGroup } from "@/components/ui/field";

import { changeOwnPasswordAction } from "../actions";
import { type OwnPasswordValues, ownPasswordSchema } from "./schemas";

export function PasswordForm() {
  const t = useTranslations("Settings");
  const form = useForm<OwnPasswordValues>({
    resolver: zodResolver(ownPasswordSchema),
    defaultValues: { currentPassword: "", password: "", confirmPassword: "" },
  });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const error = await changeOwnPasswordAction(values).catch(() => "failed" as const);
    if (error) {
      form.setError("root", { message: t(error) });
      return;
    }
    form.reset();
    toast.success(t("passwordChanged"));
  });

  return (
    <form noValidate onSubmit={onSubmit}>
      <FieldGroup>
        <FormField
          control={form.control}
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          label={t("currentPassword")}
        />
        <FormField
          control={form.control}
          name="password"
          type="password"
          autoComplete="new-password"
          label={t("newPassword")}
          description={t("passwordHelp")}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          label={t("confirmPassword")}
        />
        <FieldError>{errors.root?.message}</FieldError>
        <SubmitButton pending={isSubmitting} className="self-start">
          {t("changePassword")}
        </SubmitButton>
      </FieldGroup>
    </form>
  );
}
