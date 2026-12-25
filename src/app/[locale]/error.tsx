"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations("Error");

  return (
    <EmptyState icon={TriangleAlert} title={t("title")} description={t("description")} className="min-h-dvh">
      <Button onClick={reset}>{t("action")}</Button>
    </EmptyState>
  );
}
