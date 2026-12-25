import { Lock } from "lucide-react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/empty-state";
import { SignOutButton } from "@/components/sign-out-button";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function Page() {
  const t = useTranslations("Unauthorized");

  return (
    <EmptyState icon={Lock} title={t("title")} description={t("description")} className="min-h-dvh">
      <Button asChild>
        <Link href="/dashboard">{t("action")}</Link>
      </Button>
      <SignOutButton />
    </EmptyState>
  );
}
