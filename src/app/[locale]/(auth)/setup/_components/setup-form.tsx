"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { SubmitButton } from "@/components/submit-button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";

import { createFirstAdminAction } from "../actions";
import { type SetupValues, setupSchema } from "./setup-schema";

export function SetupForm() {
  const t = useTranslations("Setup");
  const router = useRouter();
  const form = useForm<SetupValues>({
    resolver: zodResolver(setupSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await createFirstAdminAction(values).catch(() => "failed" as const);
    if (result !== "created") {
      form.setError("root", { message: t(result) });
      return;
    }
    const { error } = await authClient.signIn.email({ email: values.email, password: values.password });
    router.replace(error ? "/login" : "/dashboard");
    router.refresh();
  });

  return (
    <form noValidate onSubmit={onSubmit}>
      <FieldGroup>
        <FormField control={form.control} name="name" autoComplete="name" label={t("name")} />
        <FormField control={form.control} name="email" type="email" autoComplete="email" label={t("email")} />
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
      </FieldGroup>
    </form>
  );
}
