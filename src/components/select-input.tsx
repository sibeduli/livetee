import type { ReactNode } from "react";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SelectInputProps<Value extends string> {
  id: string;
  label: string;
  description?: string;
  /** Shown while nothing is chosen yet. */
  placeholder?: string;
  value: Value | "";
  options: readonly { value: Value; label: string; icon?: ReactNode }[];
  onChange: (value: Value) => void;
}

export function SelectInput<Value extends string>({
  id,
  label,
  description,
  placeholder,
  value,
  options,
  onChange,
}: SelectInputProps<Value>) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value} onValueChange={(next) => onChange(next as Value)}>
        <SelectTrigger id={id} aria-describedby={description ? `${id}-help` : undefined}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.icon}
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {description && <FieldDescription id={`${id}-help`}>{description}</FieldDescription>}
    </Field>
  );
}
