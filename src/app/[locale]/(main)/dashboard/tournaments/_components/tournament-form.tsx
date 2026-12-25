"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { FormField } from "@/components/form-field";
import { PageHeader } from "@/components/page-header";
import { SelectField } from "@/components/select-field";
import { SettingsCard } from "@/components/settings-card";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useUnsavedChanges, useWarnUnsaved } from "@/components/unsaved-changes";
import { Link, useRouter } from "@/i18n/navigation";
import type { TimeZoneKey } from "@/lib/course/schema";
import {
  DIVISION_METHODS,
  PLAY_TYPES,
  SCORINGS,
  SCRAMBLE_LABELS,
  START_TYPES,
  STATUSES,
  TIE_BREAKS,
} from "@/lib/tournament/options";
import { type TournamentValues, tournamentSchema } from "@/lib/tournament/schema";

import { saveTournamentAction } from "../actions";
import { DivisionsField } from "./divisions-field";
import { RoundsField } from "./rounds-field";

interface TournamentFormProps {
  id: string | null;
  saved: TournamentValues;
  timeZone: TimeZoneKey;
}

export function TournamentForm({ id, saved, timeZone }: TournamentFormProps) {
  const t = useTranslations("Tournaments");
  const router = useRouter();
  const { setUnsaved } = useUnsavedChanges();
  const form = useForm({ resolver: zodResolver(tournamentSchema), defaultValues: saved, mode: "onTouched" });
  const control = form.control;
  const { isDirty, isSubmitting } = form.formState;
  const isScramble = useWatch({ control, name: "playType" }) === "scramble";
  useWarnUnsaved(isDirty);

  const onSubmit = form.handleSubmit(
    async (values) => {
      const error = await saveTournamentAction(id, values).catch(() => "failed" as const);
      if (error) {
        toast.error(t(error));
        return;
      }
      setUnsaved(false);
      toast.success(t("saved"));
      router.push("/dashboard/tournaments");
    },
    () => toast.error(t("checkForm")),
  );

  return (
    <form noValidate onSubmit={onSubmit} className="flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Button asChild variant="ghost">
          <Link href="/dashboard/tournaments">
            <ArrowLeft data-icon="inline-start" />
            {t("back")}
          </Link>
        </Button>
        <PageHeader title={id ? saved.name : t("add")} description={t("formDescription")} />
      </div>

      <SettingsCard title={t("generalTitle")} description={t("generalDescription")}>
        <FieldGroup>
          <FormField control={control} name="name" autoComplete="off" label={t("name")} description={t("nameHelp")} />
          <SelectField
            control={control}
            name="status"
            label={t("status")}
            description={t("statusHelp")}
            options={STATUSES.map((value) => ({ value, label: t(`statuses.${value}`) }))}
          />
        </FieldGroup>
      </SettingsCard>

      <SettingsCard title={t("roundsTitle")} description={t("roundsDescription")}>
        <FieldGroup>
          <SelectField
            control={control}
            name="startType"
            label={t("startType")}
            description={t("startTypeHelp")}
            options={START_TYPES.map((value) => ({ value, label: t(`startTypes.${value}`) }))}
          />
          <RoundsField control={control} timeZone={timeZone} />
        </FieldGroup>
      </SettingsCard>

      <SettingsCard title={t("playTitle")} description={t("playDescription")}>
        <FieldGroup>
          <SelectField
            control={control}
            name="playType"
            label={t("playType")}
            description={t("playTypeHelp")}
            options={PLAY_TYPES.map((value) => ({ value, label: t(`playTypes.${value}`) }))}
          />
          {isScramble ? (
            <SelectField
              control={control}
              name="scrambleLabel"
              label={t("scrambleLabel")}
              description={t("scrambleLabelHelp")}
              options={SCRAMBLE_LABELS.map((value) => ({ value, label: t(`scrambleLabels.${value}`) }))}
            />
          ) : (
            <SelectField
              control={control}
              name="scoring"
              label={t("scoring")}
              description={t("scoringHelp")}
              options={SCORINGS.map((value) => ({ value, label: t(`scorings.${value}`) }))}
            />
          )}
          <SelectField
            control={control}
            name="tieBreak"
            label={t("tieBreak")}
            description={t("tieBreakHelp")}
            options={TIE_BREAKS.map((value) => ({ value, label: t(`tieBreaks.${value}`) }))}
          />
        </FieldGroup>
      </SettingsCard>

      <SettingsCard title={t("divisionsTitle")} description={t("divisionsDescription")}>
        <FieldGroup>
          {!isScramble && (
            <SelectField
              control={control}
              name="divisionMethod"
              label={t("divisionMethod")}
              description={t("divisionMethodHelp")}
              options={DIVISION_METHODS.map((value) => ({ value, label: t(`divisionMethods.${value}`) }))}
            />
          )}
          <DivisionsField control={control} />
        </FieldGroup>
      </SettingsCard>

      <div className="bg-popover sticky bottom-4 z-40 flex justify-end rounded-xl border p-3 shadow-lg">
        <SubmitButton pending={isSubmitting}>{t("save")}</SubmitButton>
      </div>
    </form>
  );
}
