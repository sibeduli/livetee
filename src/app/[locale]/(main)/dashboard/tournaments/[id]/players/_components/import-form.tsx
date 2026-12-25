import { useState, useTransition } from "react";

import { CircleCheck, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { SubmitButton } from "@/components/submit-button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { checkImportRows, type ImportContext, MAX_IMPORT_ROWS, parsePastedRows } from "@/lib/player/import";
import type { PlayersData } from "@/server/players";

import { importPlayersAction } from "../actions";

const SAMPLE_SIZE = 3;

interface ImportFormProps {
  event: PlayersData["event"];
  context: ImportContext;
  onClose: () => void;
}

export function ImportForm({ event, context, onClose }: ImportFormProps) {
  const t = useTranslations("Players");
  const [text, setText] = useState("");
  const [pending, startTransition] = useTransition();
  const rows = parsePastedRows(text);
  const isTooLong = rows.length > MAX_IMPORT_ROWS;
  const checked = isTooLong ? [] : checkImportRows(rows, context);
  const good = checked.filter((item) => "player" in item);
  const problems = checked.flatMap((item, index) => ("problem" in item ? { ...item, number: index + 1 } : []));

  const onImport = () =>
    startTransition(async () => {
      const added = await importPlayersAction(event.id, rows).catch(() => null);
      if (added === null) {
        toast.error(t("failed"));
        return;
      }
      toast.success(t("imported", { count: added }));
      onClose();
    });

  return (
    <div className="grid min-w-0 gap-4">
      <DialogHeader className="pr-10">
        <DialogTitle>{t("import")}</DialogTitle>
        <DialogDescription>{t("importDescription")}</DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel htmlFor="pasted-rows">{t("importLabel")}</FieldLabel>
        <Textarea
          id="pasted-rows"
          value={text}
          onChange={(change) => setText(change.target.value)}
          aria-describedby="pasted-rows-help"
          className="field-sizing-fixed h-40 whitespace-pre"
        />
        <FieldDescription id="pasted-rows-help">
          {t(event.isScramble ? "importHelpTeam" : "importHelp")}
        </FieldDescription>
      </Field>
      <div role="status" className="flex flex-col gap-4 wrap-anywhere">
        {isTooLong && <p className="text-destructive">{t("importTooLong", { max: MAX_IMPORT_ROWS })}</p>}
        {good.length > 0 && (
          <div>
            <p className="flex items-center gap-2 font-medium">
              <CircleCheck aria-hidden className="size-5 shrink-0" />
              {t("importReady", { count: good.length })}
            </p>
            <ul className="text-muted-foreground mt-1 pl-7">
              {good.slice(0, SAMPLE_SIZE).map(({ row }) => (
                <li key={row.name}>
                  {[row.name, row.handicap, row.gender, row.division, row.tee, row.team].filter(Boolean).join(" · ")}
                </li>
              ))}
              {good.length > SAMPLE_SIZE && <li>{t("importMore", { count: good.length - SAMPLE_SIZE })}</li>}
            </ul>
          </div>
        )}
        {problems.length > 0 && (
          <div>
            <p className="text-warning flex items-center gap-2 font-medium">
              <TriangleAlert aria-hidden className="size-5 shrink-0" />
              {t("importSkipped", { count: problems.length })}
            </p>
            <ul className="mt-1 max-h-48 overflow-y-auto pl-7">
              {problems.map(({ row, problem, number }) => (
                <li key={number}>
                  {t("importRow", { number })} {t(`problems.${problem}`, { ...row })}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <DialogFooter>
        <SubmitButton type="button" pending={pending} disabled={pending || good.length === 0} onClick={onImport}>
          {t("importSave", { count: good.length })}
        </SubmitButton>
      </DialogFooter>
    </div>
  );
}
