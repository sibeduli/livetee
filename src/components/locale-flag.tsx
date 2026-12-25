import type { Locale } from "next-intl";

import "@/styles/flag-icons/flags.css";

const FLAG_CLASSES: Record<Locale, string> = { id: "flag:ID", en: "flag:GB" };

export function LocaleFlag({ locale }: { locale: Locale }) {
  return <span aria-hidden className={FLAG_CLASSES[locale]} />;
}
