"use client";

import { type ReactNode, useSyncExternalStore } from "react";

import { RotateCw, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

const PHONE_SIZE = 600;

/** Width alone is not enough, because some TV browsers report a small screen. */
function getDevice() {
  if (!window.matchMedia("(pointer: coarse)").matches) return "tv";
  if (Math.min(window.screen.width, window.screen.height) < PHONE_SIZE) return "phone";
  return window.innerHeight > window.innerWidth ? "upright" : "tv";
}

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

export function DeviceGuard({ tournamentId, children }: { tournamentId: string | null; children: ReactNode }) {
  const t = useTranslations("Tv");
  const device = useSyncExternalStore(subscribe, getDevice, () => "tv" as const);

  if (device === "upright") {
    return (
      <EmptyState icon={RotateCw} title={t("rotateTitle")} description={t("rotateDescription")} className="min-h-dvh" />
    );
  }
  if (device === "phone") {
    return (
      <EmptyState icon={Smartphone} title={t("phoneTitle")} description={t("phoneDescription")} className="min-h-dvh">
        <Button asChild>
          <Link href={tournamentId ? `/leaderboard/${tournamentId}` : "/leaderboard"}>{t("toLeaderboard")}</Link>
        </Button>
      </EmptyState>
    );
  }
  return children;
}
