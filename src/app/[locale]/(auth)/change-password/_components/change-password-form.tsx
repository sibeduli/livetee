"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { useSignOut } from "@/hooks/use-sign-out";
import { useRouter } from "@/i18n/navigation";

import { changePasswordAction } from "../actions";
import { type ChangePasswordValues, changePasswordSchema } from "./change-password-schema";

export function ChangePasswordForm() {
  const t = useTranslations("ChangePassword");
  const tAccount = useTranslations("Account");
  const router = useRouter();
  const signOut = useSignOut();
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
        <Button type="button" variant="ghost" onClick={signOut}>
          {tAccount("signOut")}
        </Button>
      </FieldGroup>
    </form>
  );
}
