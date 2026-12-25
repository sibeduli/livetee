import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormField } from "@/components/form-field";
import { SelectField } from "@/components/select-field";
import { SubmitButton } from "@/components/submit-button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { GENDERS, NEW_PLAYER, NONE, type PlayerValues, playerSchema } from "@/lib/player/schema";
import type { PlayerRow, PlayersData } from "@/server/players";

import { savePlayerAction } from "../actions";

interface PlayerFormProps extends Pick<PlayersData, "event" | "divisions" | "teeNames"> {
  player: PlayerRow | null;
  teamNames: string[];
  onClose: () => void;
}

export function PlayerForm({ event, divisions, teeNames, player, teamNames, onClose }: PlayerFormProps) {
  const t = useTranslations("Players");
  const form = useForm<PlayerValues>({
    resolver: zodResolver(playerSchema),
    defaultValues: player?.values ?? NEW_PLAYER,
  });
  const { isSubmitting, errors } = form.formState;
  const automaticText = event.isDivisionLater ? "divisionLater" : "divisionAutomatic";
  const noDivisionText = event.isScramble ? "divisionNone" : automaticText;

  const onSubmit = form.handleSubmit(async (values) => {
    const error = await savePlayerAction(event.id, player?.id ?? null, values).catch(() => "failed" as const);
    if (error) {
      form.setError("root", { message: t(error) });
      return;
    }
    toast.success(t("saved", { name: values.name }));
    onClose();
  });

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4">
      <DialogHeader className="pr-10">
        <DialogTitle>{t(player ? "edit" : "add")}</DialogTitle>
        <DialogDescription>{t("formDescription")}</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <FormField control={form.control} name="name" autoComplete="off" label={t("name")} />
        {event.isScramble && (
          <>
            <FormField
              control={form.control}
              name="teamName"
              autoComplete="off"
              list="team-names"
              label={t("team")}
              description={t("teamHelp")}
            />
            <datalist id="team-names">
              {teamNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </>
        )}
        <FormField
          control={form.control}
          name="handicap"
          autoComplete="off"
          label={t("handicap")}
          description={t("handicapHelp")}
        />
        <SelectField
          control={form.control}
          name="gender"
          label={t("gender")}
          options={GENDERS.map((value) => ({ value, label: t(`genders.${value}`) }))}
        />
        {divisions.length > 0 && (
          <SelectField
            control={form.control}
            name="divisionId"
            label={t("division")}
            description={event.isScramble ? t("divisionTeamHelp") : undefined}
            options={[
              {
                value: NONE,
                label: t(noDivisionText),
              },
              ...divisions.map(({ id, name }) => ({ value: id, label: name })),
            ]}
          />
        )}
        {teeNames.length > 0 && (
          <SelectField
            control={form.control}
            name="teeName"
            label={t("tee")}
            options={[{ value: NONE, label: t("teeNone") }, ...teeNames.map((name) => ({ value: name, label: name }))]}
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
