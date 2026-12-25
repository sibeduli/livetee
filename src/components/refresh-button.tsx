"use client";

import { useTransition } from "react";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "@/i18n/navigation";

export function RefreshButton() {
  const t = useTranslations("Common");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      disabled={pending}
      aria-busy={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      {pending ? <Spinner aria-hidden className="size-5" /> : <RefreshCw />}
      {t("refresh")}
    </Button>
  );
}
