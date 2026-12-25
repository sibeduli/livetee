"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { SignOutButton } from "@/components/sign-out-button";
import { SubmitButton } from "@/components/submit-button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { useRouter } from "@/i18n/navigation";

import { changePasswordAction } from "../actions";
import { type ChangePasswordValues, changePasswordSchema } from "./change-password-schema";

export function ChangePasswordForm() {
  const t = useTranslations("ChangePassword");
  const router = useRouter();
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await changePasswordAction(values).catch(() => "failed" as const);
    if (result !== "changed") {
      form.setError("root", { message: t(result) });
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  });

  return (
    <form noValidate onSubmit={onSubmit}>
      <FieldGroup>
        <FormField
          control={form.control}
          name="password"
          type="password"
          autoComplete="new-password"
          label={t("password")}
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
        <SubmitButton pending={isSubmitting}>{t("submit")}</SubmitButton>
        <SignOutButton />
      </FieldGroup>
    </form>
  );
}
