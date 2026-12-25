"use client";

import { useEffect, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { FormField } from "@/components/form-field";
import { PageHeader } from "@/components/page-header";
import { SettingsCard } from "@/components/settings-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { useUnsavedChanges } from "@/components/unsaved-changes";
import {
  type Appearance,
  appearanceSchema,
  findPreset,
  type ImageKey,
  isColor,
  PRESETS,
} from "@/lib/appearance/settings";

import { resetAppearanceAction, saveAppearanceAction } from "../actions";
import { AdvancedSettings } from "./advanced-settings";
import { ColorField } from "./color-field";
import { ImageField } from "./image-field";
import { PresetField } from "./preset-field";
import { PreviewFrame } from "./preview-frame";
import { SaveBar } from "./save-bar";
import { useImageDrafts } from "./use-image-drafts";

export function AppearanceForm({ saved }: { saved: Appearance }) {
  const t = useTranslations("Appearance");
  const { setUnsaved } = useUnsavedChanges();
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [openDialog, setOpenDialog] = useState<"preview" | "reset" | null>(null);
  const form = useForm<Appearance>({ resolver: zodResolver(appearanceSchema), defaultValues: saved, mode: "onChange" });
  const { isDirty, isSubmitting } = form.formState;
  const values = useWatch({ control: form.control, compute: (current: Appearance) => current });
  const images = useImageDrafts(values);
  const isUnsaved = isDirty || images.hasDrafts;

  // The preview keeps the last valid colors while a new one is being typed.
  const [validColors, setValidColors] = useState({ light: saved.primaryColor, dark: saved.primaryColorDark });
  const light = isColor(values.primaryColor) ? values.primaryColor : validColors.light;
  const dark =
    values.primaryColorDark === null || isColor(values.primaryColorDark) ? values.primaryColorDark : validColors.dark;
  if (light !== validColors.light || dark !== validColors.dark) setValidColors({ light, dark });
  const preview = (
    <PreviewFrame
      settings={{ ...values, primaryColor: light, primaryColorDark: dark }}
      logoUrl={images.getUrl("logoId")}
      darkLogoUrl={images.getUrl("darkLogoId")}
    />
  );

  useEffect(() => {
    setUnsaved(isUnsaved);
    return () => setUnsaved(false);
  }, [isUnsaved, setUnsaved]);

  const finish = (result: Awaited<ReturnType<typeof saveAppearanceAction>>, message: string) => {
    if ("error" in result) {
      toast.error(t(`errors.${result.error}`));
      return;
    }
    form.reset(result.settings);
    images.clearDrafts();
    toast.success(message);
  };

  const onSubmit = form.handleSubmit(
    async (settings) => {
      const result = await saveAppearanceAction(settings, images.toFormData()).catch(() => ({
        error: "failed" as const,
      }));
      finish(result, t("saved"));
    },
    // Open the section, so a mistake inside it is never hidden.
    () => setIsAdvancedOpen(true),
  );

  const onReset = async () => {
    finish(await resetAppearanceAction().catch(() => ({ error: "failed" as const })), t("resetDone"));
    setOpenDialog(null);
  };

  const setField = <Key extends keyof Appearance>(key: Key, value: Appearance[Key]) =>
    form.setValue(key as never, value as never, { shouldDirty: true, shouldValidate: true });

  const imageField = (key: ImageKey, label: string, description: string) => (
    <ImageField
      id={key}
      label={label}
      description={description}
      url={images.getUrl(key)}
      onSelect={(file) => images.selectImage(key, file)}
      onRemove={() => {
        images.removeDraft(key);
        setField(key, null);
      }}
    />
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title={t("title")} description={t("description")} />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="xl:hidden" onClick={() => setOpenDialog("preview")}>
            <Eye data-icon="inline-start" />
            {t("showPreview")}
          </Button>
          <Button variant="outline" onClick={() => setOpenDialog("reset")}>
            <RotateCcw data-icon="inline-start" />
            {t("reset")}
          </Button>
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <form noValidate onSubmit={onSubmit} className="@container flex min-w-0 flex-col gap-6">
          <SettingsCard title={t("presetTitle")} description={t("presetDescription")}>
            <PresetField
              value={findPreset(values)}
              onChange={(preset) => {
                for (const [key, value] of Object.entries(PRESETS[preset])) setField(key as keyof Appearance, value);
              }}
            />
          </SettingsCard>
          <SettingsCard title={t("identityTitle")} description={t("identityDescription")}>
            <FieldGroup>
              <FormField
                control={form.control}
                name="siteName"
                autoComplete="off"
                label={t("siteName")}
                description={t("siteNameHelp")}
              />
              {imageField("logoId", t("logo"), t("logoHelp"))}
            </FieldGroup>
          </SettingsCard>
          <SettingsCard title={t("colorTitle")} description={t("colorDescription")}>
            <ColorField control={form.control} />
          </SettingsCard>
          <AdvancedSettings
            control={form.control}
            isOpen={isAdvancedOpen}
            onOpenChange={setIsAdvancedOpen}
            darkLogoField={imageField("darkLogoId", t("advanced.darkLogo"), t("advanced.darkLogoHelp"))}
            faviconField={imageField("faviconId", t("advanced.favicon"), t("advanced.faviconHelp"))}
          />
          {isUnsaved && (
            <SaveBar
              pending={isSubmitting}
              onCancel={() => {
                form.reset();
                images.clearDrafts();
              }}
            />
          )}
        </form>
        <aside aria-label={t("preview")} className="sticky top-22 hidden h-[calc(100dvh-7rem)] xl:block">
          {preview}
        </aside>
      </div>

      {openDialog === "preview" && (
        <Dialog open onOpenChange={() => setOpenDialog(null)}>
          <DialogContent className="h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)]">
            <DialogHeader className="pr-10">
              <DialogTitle>{t("preview")}</DialogTitle>
              <DialogDescription>{t("previewDescription")}</DialogDescription>
            </DialogHeader>
            {preview}
          </DialogContent>
        </Dialog>
      )}
      {openDialog === "reset" && (
        <ConfirmDialog
          title={t("resetTitle")}
          description={t("resetDescription")}
          confirmLabel={t("reset")}
          onConfirm={onReset}
          onClose={() => setOpenDialog(null)}
        />
      )}
    </div>
  );
}
