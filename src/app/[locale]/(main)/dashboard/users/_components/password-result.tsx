import { Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function PasswordResult({ email, password }: { email: string; password: string }) {
  const t = useTranslations("Users.password");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(t("copyText", { email, password }));
      toast.success(t("copied"));
    } catch {
      toast.error(t("copyFailed"));
    }
  };

  return (
    <>
      <DialogHeader className="pr-10">
        <DialogTitle>{t("resultTitle")}</DialogTitle>
        <DialogDescription>{t("resultDescription")}</DialogDescription>
      </DialogHeader>
      <dl className="bg-muted flex flex-col gap-3 rounded-lg p-4 wrap-anywhere">
        <div>
          <dt className="text-muted-foreground text-sm">{t("email")}</dt>
          <dd>{email}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">{t("label")}</dt>
          <dd className="font-mono text-lg font-medium">{password}</dd>
        </div>
      </dl>
      <DialogFooter showCloseButton>
        <Button onClick={copy}>
          <Copy data-icon="inline-start" />
          {t("copy")}
        </Button>
      </DialogFooter>
    </>
  );
}
