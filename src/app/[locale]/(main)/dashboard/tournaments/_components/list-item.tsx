import type { ReactNode } from "react";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

interface ListItemProps {
  title: string;
  /** Without this the item cannot be removed. */
  onRemove?: () => void;
  children: ReactNode;
}

export function ListItem({ title, onRemove, children }: ListItemProps) {
  const t = useTranslations("Tournaments");

  return (
    <fieldset className="@container rounded-lg border p-3">
      <legend className="sr-only">{title}</legend>
      <div className="mb-3 flex min-h-(--control-height) items-center justify-between gap-2">
        <span aria-hidden className="font-semibold">
          {title}
        </span>
        {onRemove && (
          <Button type="button" variant="ghost" aria-label={`${t("remove")}: ${title}`} onClick={onRemove}>
            <Trash2 data-icon="inline-start" />
            {t("remove")}
          </Button>
        )}
      </div>
      <div className="grid gap-4 @md:grid-cols-2">{children}</div>
    </fieldset>
  );
}
