import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { SelectField } from "@/components/select-field";
import { SubmitButton } from "@/components/submit-button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import {
  type GenerateValues,
  GROUP_METHODS,
  GROUP_SIZES,
  generateSchema,
  INTERVALS,
  START_HOLE_CHOICES,
} from "@/lib/group/schema";
import type { GroupsData } from "@/server/groups";

import { generateGroupsAction, type RoundKey } from "../actions";

interface GenerateFormProps {
  event: GroupsData["event"];
  roundKey: RoundKey;
  hasGroups: boolean;
  onClose: () => void;
}

export function GenerateForm({ event, roundKey, hasGroups, onClose }: GenerateFormProps) {
  const t = useTranslations("Groups");
  const form = useForm<GenerateValues>({
    resolver: zodResolver(generateSchema),
    defaultValues: { method: "mixed", size: "4", interval: "10", startHoles: "one" },
  });
  const control = form.control;
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const error = await generateGroupsAction(roundKey, values).catch(() => "failed" as const);
    if (error) {
      form.setError("root", { message: t(`errors.${error}`) });
      return;
    }
    toast.success(t("generated"));
    onClose();
  });

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4">
      <DialogHeader className="pr-10">
        <DialogTitle>{t("generate")}</DialogTitle>
        <DialogDescription>{t("generateDescription")}</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        {event.hasDivisions && (
          <SelectField
            control={control}
            name="method"
            label={t("method")}
            description={t("methodHelp")}
            options={GROUP_METHODS.map((value) => ({ value, label: t(`methods.${value}`) }))}
          />
        )}
        <SelectField
          control={control}
          name="size"
          label={t("size")}
          description={t(event.isScramble ? "sizeTeamHelp" : "sizeHelp")}
          options={GROUP_SIZES.map((value) => ({ value, label: t("playerCount", { count: Number(value) }) }))}
        />
        {!event.isShotgun && (
          <>
            <SelectField
              control={control}
              name="interval"
              label={t("interval")}
              options={INTERVALS.map((value) => ({ value, label: t("minutes", { count: Number(value) }) }))}
            />
            <SelectField
              control={control}
              name="startHoles"
              label={t("startHoles")}
              options={START_HOLE_CHOICES.map((value) => ({ value, label: t(`startHoleChoices.${value}`) }))}
            />
          </>
        )}
        {hasGroups && (
          <p className="text-warning flex items-start gap-2">
            <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
            {t("replaceWarning")}
          </p>
        )}
        <FieldError>{errors.root?.message}</FieldError>
      </FieldGroup>
      <DialogFooter>
        <SubmitButton pending={isSubmitting}>{t("generate")}</SubmitButton>
      </DialogFooter>
    </form>
  );
}
