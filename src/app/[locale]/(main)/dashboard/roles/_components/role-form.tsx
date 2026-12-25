import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormField } from "@/components/form-field";
import { SubmitButton } from "@/components/submit-button";
import { Checkbox } from "@/components/ui/checkbox";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { pages } from "@/config/navigation";
import { DEFAULT_ROLE } from "@/config/roles";
import type { RoleRow } from "@/server/roles";

import { saveRoleAction } from "../actions";
import { type RoleFormValues, roleFormSchema } from "./schemas";

export function RoleForm({ role, onClose }: { role: RoleRow | null; onClose: () => void }) {
  const t = useTranslations("Roles");
  const tNavigation = useTranslations("Navigation");
  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: { name: role?.name ?? "", pages: role?.pages ?? [] },
  });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const error = await saveRoleAction(role?.id ?? null, values).catch(() => "failed" as const);
    if (error) {
      form.setError("root", { message: t(`errors.${error}`) });
      return;
    }
    toast.success(t("saved"));
    onClose();
  });

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4">
      <DialogHeader className="pr-10">
        <DialogTitle>{role ? `${t("edit")}: ${role.name}` : t("add")}</DialogTitle>
        <DialogDescription>{t(role ? "editDescription" : "description")}</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        {role?.id !== DEFAULT_ROLE && (
          <FormField
            control={form.control}
            name="name"
            autoComplete="off"
            label={t("name")}
            description={t("nameHelp")}
          />
        )}
        <Controller
          control={form.control}
          name="pages"
          render={({ field }) => (
            <FieldSet>
              <FieldLegend>{t("pages")}</FieldLegend>
              <div>
                {pages.map((page) => (
                  <Field key={page.id} orientation="horizontal" data-disabled={page.adminOnly}>
                    <Checkbox
                      id={`page-${page.id}`}
                      disabled={page.adminOnly}
                      checked={field.value.includes(page.id)}
                      onCheckedChange={(checked) =>
                        field.onChange(checked ? [...field.value, page.id] : field.value.filter((id) => id !== page.id))
                      }
                    />
                    <FieldLabel
                      htmlFor={`page-${page.id}`}
                      className="min-h-(--control-height) flex-1 items-center font-normal"
                    >
                      {tNavigation(page.titleKey)}
                      {page.adminOnly && <span className="text-muted-foreground">({t("adminOnly")})</span>}
                    </FieldLabel>
                  </Field>
                ))}
              </div>
            </FieldSet>
          )}
        />
        <FieldError>{errors.root?.message}</FieldError>
      </FieldGroup>
      <DialogFooter>
        <SubmitButton pending={isSubmitting}>{t("save")}</SubmitButton>
      </DialogFooter>
    </form>
  );
}
