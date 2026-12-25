import type { ComponentProps } from "react";

import { type Control, Controller, type FieldPath, type FieldValues } from "react-hook-form";

import { SelectInput } from "@/components/select-input";

interface SelectFieldProps<Values extends FieldValues>
  extends Omit<ComponentProps<typeof SelectInput>, "id" | "value" | "onChange"> {
  control: Control<Values>;
  name: FieldPath<Values>;
}

export function SelectField<Values extends FieldValues>({ control, name, ...props }: SelectFieldProps<Values>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => <SelectInput {...props} id={name} value={field.value} onChange={field.onChange} />}
    />
  );
}
