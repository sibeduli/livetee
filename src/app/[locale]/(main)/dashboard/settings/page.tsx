import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/server/session";

import { DisplaySettings } from "./_components/display-settings";
import { PasswordForm } from "./_components/password-form";
import { ProfileForm } from "./_components/profile-form";
import { SettingsCard } from "./_components/settings-card";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Settings");
  return { title: t("title") };
}

export default async function Page() {
  const { name, email } = await requireUser();
  const t = await getTranslations("Settings");

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      <SettingsCard title={t("displayTitle")} description={t("displayDescription")}>
        <DisplaySettings />
      </SettingsCard>
      <SettingsCard title={t("profileTitle")} description={t("profileDescription")}>
        <ProfileForm name={name} email={email} />
      </SettingsCard>
      <SettingsCard title={t("passwordTitle")} description={t("passwordDescription")}>
        <PasswordForm />
      </SettingsCard>
    </div>
  );
}
