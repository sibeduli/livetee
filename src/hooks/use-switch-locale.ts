import type { Locale } from "next-intl";

import { useIsSignedIn } from "@/components/account-preferences";
import { usePathname, useRouter } from "@/i18n/navigation";
import { savePreferencesAction } from "@/server/preference-actions";

export function useSwitchLocale() {
  const isSignedIn = useIsSignedIn();
  const pathname = usePathname();
  const router = useRouter();

  return (locale: Locale) => {
    if (isSignedIn) void savePreferencesAction({ locale });
    router.replace(`${pathname}${window.location.search}`, { locale });
  };
}
