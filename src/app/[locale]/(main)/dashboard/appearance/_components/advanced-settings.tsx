import type { ReactNode } from "react";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Control } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { SelectField } from "@/components/select-field";
import { SettingsCard } from "@/components/settings-card";
import { SwitchField } from "@/components/switch-field";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { FieldGroup } from "@/components/ui/field";
import {
  ANIMATION_VALUES,
  type Appearance,
  CONTENT_WIDTH_VALUES,
  CORNER_VALUES,
  DENSITY_VALUES,
} from "@/lib/appearance/settings";
import { FONT_KEYS, FONT_NAMES } from "@/lib/fonts/options";
import { TEXT_SIZE_VALUES } from "@/lib/preferences/text-size";

import { FooterLinksField } from "./footer-links-field";

interface AdvancedSettingsProps {
  control: Control<Appearance>;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  darkLogoField: ReactNode;
  faviconField: ReactNode;
}

export function AdvancedSettings({
  control,
  isOpen,
  onOpenChange,
  darkLogoField,
  faviconField,
}: AdvancedSettingsProps) {
  const t = useTranslations("Appearance.advanced");
  const tTextSize = useTranslations("TextSize");

  return (
    <Collapsible open={isOpen} onOpenChange={onOpenChange} className="group/advanced flex flex-col gap-6">
      <CollapsibleTrigger asChild>
        <Button type="button" variant="outline" className="w-full justify-between">
          {t("title")}
          <ChevronDown className="transition-transform group-data-[state=open]/advanced:rotate-180" />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="flex flex-col gap-6">
        <SettingsCard title={t("brandTitle")} description={t("brandDescription")}>
          <FieldGroup>
            {darkLogoField}
            {faviconField}
            <SelectField
              control={control}
              name="font"
              label={t("font")}
              description={t("fontHelp")}
              options={FONT_KEYS.map((font) => ({ value: font, label: FONT_NAMES[font] }))}
            />
            <SelectField
              control={control}
              name="corners"
              label={t("corners")}
              description={t("cornersHelp")}
              options={CORNER_VALUES.map((value) => ({ value, label: t(`cornerOptions.${value}`) }))}
            />
          </FieldGroup>
        </SettingsCard>
        <SettingsCard title={t("layoutTitle")} description={t("layoutDescription")}>
          <FieldGroup>
            <SwitchField
              control={control}
              name="collapsibleSidebar"
              label={t("collapsibleSidebar")}
              description={t("collapsibleSidebarHelp")}
            />
            <SelectField
              control={control}
              name="contentWidth"
              label={t("contentWidth")}
              description={t("contentWidthHelp")}
              options={CONTENT_WIDTH_VALUES.map((value) => ({ value, label: t(`contentWidthOptions.${value}`) }))}
            />
            <SwitchField
              control={control}
              name="breadcrumbs"
              label={t("breadcrumbs")}
              description={t("breadcrumbsHelp")}
            />
            <FormField
              control={control}
              name="footerText"
              autoComplete="off"
              label={t("footerText")}
              description={t("footerTextHelp")}
            />
            <FooterLinksField control={control} />
          </FieldGroup>
        </SettingsCard>
        <SettingsCard title={t("readabilityTitle")} description={t("readabilityDescription")}>
          <FieldGroup>
            <SelectField
              control={control}
              name="textSize"
              label={tTextSize("label")}
              description={t("textSizeHelp")}
              options={TEXT_SIZE_VALUES.map((value) => ({ value, label: `${tTextSize(value)} (${value}%)` }))}
            />
            <SelectField
              control={control}
              name="density"
              label={t("density")}
              description={t("densityHelp")}
              options={DENSITY_VALUES.map((value) => ({ value, label: t(`densityOptions.${value}`) }))}
            />
            <SelectField
              control={control}
              name="animation"
              label={t("animation")}
              description={t("animationHelp")}
              options={ANIMATION_VALUES.map((value) => ({ value, label: t(`animationOptions.${value}`) }))}
            />
            <SwitchField
              control={control}
              name="highContrast"
              label={t("highContrast")}
              description={t("highContrastHelp")}
            />
            <SwitchField
              control={control}
              name="allowPersonalDisplay"
              label={t("allowPersonalDisplay")}
              description={t("allowPersonalDisplayHelp")}
            />
          </FieldGroup>
        </SettingsCard>
      </CollapsibleContent>
    </Collapsible>
  );
}
