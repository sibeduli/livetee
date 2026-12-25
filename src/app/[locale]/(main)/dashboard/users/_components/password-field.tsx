import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";

interface PasswordFieldProps<Values extends FieldValues> {
  control: Control<Values>;
  name: FieldPath<Values>;
  onGenerate: () => void;
}

export function PasswordField<Values extends FieldValues>({ control, name, onGenerate }: PasswordFieldProps<Values>) {
  const t = useTranslations("Users.password");

  return (
    <div className="flex flex-col gap-2">
      <FormField
        control={control}
        name={name}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        label={t("label")}
        description={t("help")}
      />
      <Button type="button" variant="outline" className="self-start" onClick={onGenerate}>
        <RefreshCw data-icon="inline-start" />
        {t("generate")}
      </Button>
    </div>
  );
}
