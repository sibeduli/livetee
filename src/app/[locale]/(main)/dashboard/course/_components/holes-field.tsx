import { useTranslations } from "next-intl";
import { type Control, useWatch } from "react-hook-form";

import { type CourseValues, HOLE_COUNT } from "@/lib/course/schema";

import { ParField } from "./par-field";

const HALF = HOLE_COUNT / 2;

export function HolesField({ control }: { control: Control<CourseValues> }) {
  const t = useTranslations("Course");
  const holes = useWatch({ control, name: "holes" });
  const getPar = (from: number, to: number) =>
    holes.slice(from, to).reduce((total, hole) => total + Number(hole.par), 0);

  return (
    <div className="@container flex flex-col gap-4">
      <div className="grid gap-x-8 gap-y-6 @2xl:grid-cols-2">
        {[
          { label: t("out"), from: 0, to: HALF },
          { label: t("in"), from: HALF, to: HOLE_COUNT },
        ].map(({ label, from, to }) => (
          <div key={label} className="flex flex-col gap-2">
            {holes.slice(from, to).map((_, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: a hole is its position on the course
              <ParField key={from + index} control={control} index={from + index} />
            ))}
            <p className="bg-muted flex justify-between rounded-lg px-3 py-2">
              {label}
              <strong className="font-semibold">{getPar(from, to)}</strong>
            </p>
          </div>
        ))}
      </div>
      <p className="bg-muted flex justify-between rounded-lg px-3 py-2 text-lg font-semibold">
        {t("totalPar")}
        <strong className="font-semibold">{getPar(0, HOLE_COUNT)}</strong>
      </p>
    </div>
  );
}
