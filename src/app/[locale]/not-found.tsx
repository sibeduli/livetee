import { SearchX } from "lucide-react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function Page() {
  const t = useTranslations("NotFound");

  return (
    <EmptyState icon={SearchX} title={t("title")} description={t("description")} className="min-h-dvh">
      <Button asChild>
        <Link href="/dashboard">{t("action")}</Link>
      </Button>
    </EmptyState>
  );
}
