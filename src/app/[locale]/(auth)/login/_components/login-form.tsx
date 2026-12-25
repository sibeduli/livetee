"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { FormField } from "@/components/form-field";
import { SubmitButton } from "@/components/submit-button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";
import { getAccountLocaleAction } from "@/server/preference-actions";

const loginSchema = z.object({
  email: z.email("emailInvalid"),
  password: z.string().min(1, "passwordRequired"),
  rememberMe: z.boolean(),
});

function getErrorKey({ status, code }: { status: number; code?: string }) {
  if (status === 429) return "tooManyAttempts";
  if (code === "BANNED_USER") return "deactivated";
  return status === 401 ? "wrongCredentials" : "failed";
}

export function LoginForm() {
  const t = useTranslations("Login");
  const router = useRouter();
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const { error } = await authClient.signIn.email(values);
    if (error) {
      form.setError("root", { message: t(getErrorKey(error)) });
      return;
    }
    router.replace("/dashboard", { locale: await getAccountLocaleAction().catch(() => undefined) });
    router.refresh();
  });

  return (
    <form noValidate onSubmit={onSubmit}>
      <FieldGroup>
        <FormField control={form.control} name="email" type="email" autoComplete="email" label={t("email")} />
        <FormField
          control={form.control}
          name="password"
          type="password"
          autoComplete="current-password"
          label={t("password")}
        />
        <Controller
          control={form.control}
          name="rememberMe"
          render={({ field }) => (
            <Field orientation="horizontal">
              <Checkbox
                id="rememberMe"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(!!checked)}
              />
              <FieldLabel htmlFor="rememberMe" className="min-h-(--control-height) items-center font-normal">
                {t("remember")}
              </FieldLabel>
            </Field>
          )}
        />
        <FieldError>{errors.root?.message}</FieldError>
        <SubmitButton pending={isSubmitting}>{t("submit")}</SubmitButton>
      </FieldGroup>
    </form>
  );
}
