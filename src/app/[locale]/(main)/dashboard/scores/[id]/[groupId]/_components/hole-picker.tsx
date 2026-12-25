import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { HOLE_COUNT } from "@/lib/course/schema";

interface HolePickerProps {
  current: number;
  isDone: (hole: number) => boolean;
  onChange: (hole: number) => void;
}

export function HolePicker({ current, isDone, onChange }: HolePickerProps) {
  const t = useTranslations("Scores");

  return (
    <nav aria-label={t("chooseHole")} className="flex flex-wrap gap-2">
      {Array.from({ length: HOLE_COUNT }, (_, index) => index + 1).map((hole) => (
        <Button
          key={hole}
          type="button"
          size="icon"
          variant={hole === current ? "default" : "outline"}
          aria-current={hole === current ? "step" : undefined}
          aria-label={t(isDone(hole) ? "holeDone" : "hole", { hole })}
          className="relative"
          onClick={() => onChange(hole)}
        >
          {hole}
          {isDone(hole) && <Check aria-hidden className="absolute top-0.5 right-0.5 size-3.5" />}
        </Button>
      ))}
    </nav>
  );
}
