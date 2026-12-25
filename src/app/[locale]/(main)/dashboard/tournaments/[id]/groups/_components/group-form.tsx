import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormField } from "@/components/form-field";
import { SelectField } from "@/components/select-field";
import { SubmitButton } from "@/components/submit-button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { type GroupValues, groupSchema, LETTERS, START_HOLES } from "@/lib/group/schema";
import type { GroupRow } from "@/server/groups";

import { type RoundKey, saveGroupAction } from "../actions";

interface GroupFormProps {
  isShotgun: boolean;
  startTime: string;
  roundKey: RoundKey;
  group: GroupRow | null;
  onClose: () => void;
}

export function GroupForm({ isShotgun, startTime, roundKey, group, onClose }: GroupFormProps) {
  const t = useTranslations("Groups");
  const form = useForm<GroupValues>({
    resolver: zodResolver(groupSchema),
    defaultValues: {
      startHole: String(group?.startHole ?? 1),
      letter: LETTERS.find((letter) => letter === group?.letter) ?? "A",
      teeTime: group?.teeTime ?? startTime,
    },
  });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const error = await saveGroupAction(roundKey, group?.id ?? null, values).catch(() => "failed" as const);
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
        <DialogTitle>{t(group ? "edit" : "add")}</DialogTitle>
        <DialogDescription>{t(isShotgun ? "formShotgun" : "formTeeTime")}</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        {!isShotgun && <FormField control={form.control} name="teeTime" type="time" label={t("teeTime")} />}
        <SelectField
          control={form.control}
          name="startHole"
          label={t("startHole")}
          options={START_HOLES.map((value) => ({ value, label: t("holeName", { hole: value }) }))}
        />
        {isShotgun && (
          <SelectField
            control={form.control}
            name="letter"
            label={t("letter")}
            description={t("letterHelp")}
            options={LETTERS.map((value) => ({ value, label: value }))}
          />
        )}
        <FieldError>{errors.root?.message}</FieldError>
      </FieldGroup>
      <DialogFooter>
        <SubmitButton pending={isSubmitting}>{t("save")}</SubmitButton>
      </DialogFooter>
    </form>
  );
}
