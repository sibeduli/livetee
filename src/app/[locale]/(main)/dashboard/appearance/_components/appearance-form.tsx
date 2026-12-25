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
import { type Appearance, appearanceSchema, findPreset, getImageUrl, PRESETS } from "@/lib/appearance/settings";

import { resetAppearanceAction, saveAppearanceAction } from "../actions";
import { ColorField } from "./color-field";
import { LogoField } from "./logo-field";
import { PresetField } from "./preset-field";
import { PreviewFrame } from "./preview-frame";
import { SaveBar } from "./save-bar";
import { useLogoDraft } from "./use-logo-draft";

export function AppearanceForm({ saved }: { saved: Appearance }) {
  const t = useTranslations("Appearance");
  const { setUnsaved } = useUnsavedChanges();
  const { draft, selectLogo, clearLogo } = useLogoDraft();
  const [openDialog, setOpenDialog] = useState<"preview" | "reset" | null>(null);
  const form = useForm<Appearance>({ resolver: zodResolver(appearanceSchema), defaultValues: saved, mode: "onChange" });
  const { isDirty, isSubmitting } = form.formState;
  const values = { ...saved, ...useWatch({ control: form.control }) };
  const isUnsaved = isDirty || draft !== null;
  const logoUrl = draft?.url ?? (values.logoId && getImageUrl(values.logoId));

  // The preview keeps the last valid color while a new one is being typed.
  const [validColor, setValidColor] = useState(saved.primaryColor);
  const isColorValid = appearanceSchema.shape.primaryColor.safeParse(values.primaryColor).success;
  if (isColorValid && values.primaryColor !== validColor) setValidColor(values.primaryColor);
  const preview = (
    <PreviewFrame
      settings={{ ...values, primaryColor: isColorValid ? values.primaryColor : validColor }}
      logoUrl={logoUrl}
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
    clearLogo();
    toast.success(message);
  };

  const onSubmit = form.handleSubmit(async (settings) => {
    const files = new FormData();
    if (draft) files.set("logo", draft.file);
    finish(await saveAppearanceAction(settings, files).catch(() => ({ error: "failed" as const })), t("saved"));
  });

  const onReset = async () => {
    finish(await resetAppearanceAction().catch(() => ({ error: "failed" as const })), t("resetDone"));
    setOpenDialog(null);
  };

  const setField = <Key extends keyof Appearance>(key: Key, value: Appearance[Key]) =>
    form.setValue(key as never, value as never, { shouldDirty: true, shouldValidate: true });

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
              <LogoField
                url={logoUrl}
                onSelect={selectLogo}
                onRemove={() => {
                  clearLogo();
                  setField("logoId", null);
                }}
              />
            </FieldGroup>
          </SettingsCard>
          <SettingsCard title={t("colorTitle")} description={t("colorDescription")}>
            <ColorField control={form.control} />
          </SettingsCard>
          {isUnsaved && (
            <SaveBar
              pending={isSubmitting}
              onCancel={() => {
                form.reset();
                clearLogo();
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
