import { useTranslations } from "next-intl";

import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";

export function SaveBar({ pending, onCancel }: { pending: boolean; onCancel: () => void }) {
  const t = useTranslations("Appearance");
  const tCommon = useTranslations("Common");

  return (
    <div className="bg-popover sticky bottom-4 z-40 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 shadow-lg">
      <p role="status">{t("unsaved")}</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
          {tCommon("cancel")}
        </Button>
        <SubmitButton pending={pending}>{t("save")}</SubmitButton>
      </div>
    </div>
  );
}
