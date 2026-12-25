"use client";

import { ALargeSmall } from "lucide-react";
import { useTranslations } from "next-intl";

import { OptionMenu } from "@/components/option-menu";
import { useSiteSettings } from "@/components/site-settings";
import { useTextSize } from "@/hooks/use-text-size";
import { TEXT_SIZE_VALUES } from "@/lib/preferences/text-size";

export function TextSizeSwitcher() {
  const { allowPersonalDisplay } = useSiteSettings();
  const t = useTranslations("TextSize");
  const { textSize, setTextSize } = useTextSize();

  if (!allowPersonalDisplay) return null;

  return (
    <OptionMenu
      label={t("label")}
      icon={<ALargeSmall />}
      value={textSize}
      options={TEXT_SIZE_VALUES.map((size) => ({ value: size, label: t(size) }))}
      onSelect={setTextSize}
    />
  );
}
