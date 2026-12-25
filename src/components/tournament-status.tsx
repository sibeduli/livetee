import { CircleCheck, CirclePlay, DoorOpen, PencilLine } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import type { TournamentStatus as Status } from "@/lib/tournament/options";

const STATUS_STYLES = {
  draft: { icon: PencilLine, variant: "secondary" },
  open: { icon: DoorOpen, variant: "outline" },
  running: { icon: CirclePlay, variant: "default" },
  finished: { icon: CircleCheck, variant: "outline" },
} as const;

export function TournamentStatus({ status }: { status: Status }) {
  const t = useTranslations("Tournaments");
  const { icon: Icon, variant } = STATUS_STYLES[status];

  return (
    <Badge variant={variant}>
      <Icon aria-hidden />
      {t(`statuses.${status}`)}
    </Badge>
  );
}
