"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useSignOut } from "@/hooks/use-sign-out";

export function SignOutButton() {
  const t = useTranslations("Account");

  return (
    <Button type="button" variant="ghost" onClick={useSignOut()}>
      {t("signOut")}
    </Button>
  );
}
