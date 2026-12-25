import { useState, useSyncExternalStore } from "react";

import { Copy, ExternalLink, RefreshCcw, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { SettingsCard } from "@/components/settings-card";
import { Button } from "@/components/ui/button";
import { getPathname, useRouter } from "@/i18n/navigation";

import { deleteScreenAction, replaceCodeAction } from "../../actions";

const subscribe = () => () => undefined;

export function ScreenLink({ id, name, code }: { id: string; name: string; code: string }) {
  const t = useTranslations("Screens");
  const locale = useLocale();
  const router = useRouter();
  const [dialog, setDialog] = useState<"replace" | "delete" | null>(null);
  const origin = useSyncExternalStore(
    subscribe,
    () => window.location.origin,
    () => "",
  );
  const url = `${origin}${getPathname({ href: `/tv/${code}`, locale })}`;

  const copy = () =>
    navigator.clipboard
      .writeText(url)
      .then(() => toast.success(t("copied")))
      .catch(() => toast.error(t("copyFailed")));
  const onReplace = async () => {
    const isReplaced = await replaceCodeAction(id).catch(() => false);
    setDialog(null);
    if (isReplaced) toast.success(t("replaced"));
    else toast.error(t("failed"));
  };
  const onDelete = async () => {
    const isDeleted = await deleteScreenAction(id).catch(() => false);
    setDialog(null);
    if (!isDeleted) {
      toast.error(t("failed"));
      return;
    }
    toast.success(t("deleted", { name }));
    router.push("/dashboard/screens");
  };

  return (
    <SettingsCard title={t("link")} description={t("linkDescription")}>
      <div className="flex flex-col gap-4">
        <p className="bg-muted rounded-lg p-3 font-medium break-all select-all">{url}</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={copy}>
            <Copy data-icon="inline-start" />
            {t("copy")}
          </Button>
          <Button asChild variant="outline">
            <a href={url} target="_blank" rel="noopener noreferrer">
              <ExternalLink data-icon="inline-start" />
              {t("open")}
            </a>
          </Button>
          <Button variant="outline" onClick={() => setDialog("replace")}>
            <RefreshCcw data-icon="inline-start" />
            {t("replace")}
          </Button>
          <Button variant="destructive" onClick={() => setDialog("delete")}>
            <Trash2 data-icon="inline-start" />
            {t("delete")}
          </Button>
        </div>
      </div>
      {dialog && (
        <ConfirmDialog
          title={dialog === "replace" ? t("replaceTitle") : t("deleteTitle", { name })}
          description={t(dialog === "replace" ? "replaceDescription" : "deleteDescription")}
          confirmLabel={t(dialog)}
          onConfirm={dialog === "replace" ? onReplace : onDelete}
          onClose={() => setDialog(null)}
        />
      )}
    </SettingsCard>
  );
}
