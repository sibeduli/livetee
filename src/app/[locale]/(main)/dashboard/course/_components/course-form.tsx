"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormField } from "@/components/form-field";
import { PageHeader } from "@/components/page-header";
import { SaveBar } from "@/components/save-bar";
import { SelectField } from "@/components/select-field";
import { SettingsCard } from "@/components/settings-card";
import { FieldGroup } from "@/components/ui/field";
import { useWarnUnsaved } from "@/components/unsaved-changes";
import { type CourseValues, courseSchema, TIME_ZONE_KEYS } from "@/lib/course/schema";

import { saveCourseAction } from "../actions";
import { HolesField } from "./holes-field";
import { TeesField } from "./tees-field";

export function CourseForm({ saved }: { saved: CourseValues }) {
  const t = useTranslations("Course");
  const form = useForm<CourseValues>({ resolver: zodResolver(courseSchema), defaultValues: saved, mode: "onChange" });
  const { isDirty, isSubmitting } = form.formState;
  useWarnUnsaved(isDirty);

  const onSubmit = form.handleSubmit(
    async (values) => {
      const result = await saveCourseAction(values).catch(() => null);
      if (!result) {
        toast.error(t("failed"));
        return;
      }
      form.reset(result);
      toast.success(t("saved"));
    },
    () => toast.error(t("checkForm")),
  );

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      <SettingsCard title={t("detailsTitle")} description={t("detailsDescription")}>
        <FieldGroup>
          <FormField
            control={form.control}
            name="name"
            autoComplete="off"
            label={t("name")}
            description={t("nameHelp")}
          />
          <SelectField
            control={form.control}
            name="timeZone"
            label={t("timeZone")}
            description={t("timeZoneHelp")}
            options={TIME_ZONE_KEYS.map((key) => ({ value: key, label: t(`timeZones.${key}`) }))}
          />
        </FieldGroup>
      </SettingsCard>
      <SettingsCard title={t("teesTitle")} description={t("teesDescription")}>
        <TeesField control={form.control} />
      </SettingsCard>
      <SettingsCard title={t("holesTitle")} description={t("holesDescription")}>
        <HolesField control={form.control} />
      </SettingsCard>
      <SettingsCard title={t("localRulesTitle")} description={t("localRulesDescription")}>
        <FormField control={form.control} multiline name="localRules" label={t("localRules")} />
      </SettingsCard>
      {isDirty && <SaveBar pending={isSubmitting} onCancel={() => form.reset()} />}
    </form>
  );
}
