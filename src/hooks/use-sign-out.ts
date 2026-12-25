import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";

export function useSignOut() {
  const t = useTranslations("Account");
  const router = useRouter();

  return async () => {
    const { error } = await authClient.signOut();
    if (error) {
      toast.error(t("signOutFailed"));
      return;
    }
    router.replace("/login");
    router.refresh();
  };
}
