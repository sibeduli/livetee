import { LayoutDashboard } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard");
  return { title: t("title") };
}

export default function Page() {
  const t = useTranslations("Dashboard");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      <EmptyState
        icon={LayoutDashboard}
        title={t("emptyTitle")}
        description={t("emptyDescription")}
        className="border"
      />
    </div>
  );
}
