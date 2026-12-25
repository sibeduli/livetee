import { useEffect } from "react";

import { useRouter } from "@/i18n/navigation";

const REFRESH_TIME = 20_000;

/** Gets new scores while the page is visible, and right away when someone comes back to it. */
export function useAutoRefresh(isActive: boolean) {
  const router = useRouter();

  useEffect(() => {
    if (!isActive) return;
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = window.setInterval(refresh, REFRESH_TIME);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [isActive, router]);
}
