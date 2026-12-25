"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormField } from "@/components/form-field";
import { SubmitButton } from "@/components/submit-button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { saveProfileAction } from "../actions";
import { type ProfileValues, profileSchema } from "./schemas";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const t = useTranslations("Settings");
  const form = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: { name } });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const error = await saveProfileAction(values).catch(() => "failed" as const);
    if (error) form.setError("root", { message: t(error) });
    else toast.success(t("profileSaved"));
  });

  return (
    <form noValidate onSubmit={onSubmit}>
      <FieldGroup>
        <FormField control={form.control} name="name" autoComplete="name" label={t("name")} />
        <Field>
          <FieldLabel htmlFor="email">{t("email")}</FieldLabel>
          <Input id="email" type="email" value={email} readOnly aria-describedby="email-help" className="bg-muted" />
          <FieldDescription id="email-help">{t("emailHelp")}</FieldDescription>
        </Field>
        <FieldError>{errors.root?.message}</FieldError>
        <SubmitButton pending={isSubmitting} className="self-start">
          {t("saveProfile")}
        </SubmitButton>
      </FieldGroup>
    </form>
  );
}
