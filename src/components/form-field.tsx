import type { ComponentProps } from "react";

import { type Messages, useTranslations } from "next-intl";
import { type Control, Controller, type FieldPath, type FieldValues } from "react-hook-form";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface FormFieldProps<Values extends FieldValues> extends Omit<ComponentProps<typeof Input>, "name" | "id"> {
  control: Control<Values>;
  name: FieldPath<Values>;
  label: string;
  description?: string;
}

/** Validation messages in form schemas are keys from the "Validation" group in the messages files. */
export function FormField<Values extends FieldValues>({
  control,
  name,
  label,
  description,
  ...inputProps
}: FormFieldProps<Values>) {
  const t = useTranslations("Validation");

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { invalid, error } }) => (
        <Field data-invalid={invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Input
            {...inputProps}
            {...field}
            id={name}
            aria-invalid={invalid}
            aria-describedby={invalid || description ? `${name}-help` : undefined}
          />
          {invalid ? (
            <FieldError id={`${name}-help`}>{t(error?.message as keyof Messages["Validation"])}</FieldError>
          ) : (
            description && <FieldDescription id={`${name}-help`}>{description}</FieldDescription>
          )}
        </Field>
      )}
    />
  );
}
