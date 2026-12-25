import type { Locale } from "next-intl";

import "@/styles/flag-icons/flags.css";

const FLAG_CLASSES: Record<Locale, string> = { id: "flag:ID shrink-0", en: "flag:GB shrink-0" };

export function LocaleFlag({ locale }: { locale: Locale }) {
  return <span aria-hidden className={FLAG_CLASSES[locale]} />;
}
