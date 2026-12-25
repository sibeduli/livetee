import type { Locale } from "next-intl";

import { usePathname, useRouter } from "@/i18n/navigation";

export function useSwitchLocale() {
  const pathname = usePathname();
  const router = useRouter();

  return (locale: Locale) => router.replace(`${pathname}${window.location.search}`, { locale });
}
