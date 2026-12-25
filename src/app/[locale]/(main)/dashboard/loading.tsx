import { useTranslations } from "next-intl";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const ROWS = ["first", "second", "third", "fourth", "fifth"];

export default function Loading() {
  const t = useTranslations("Common");

  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">{t("loading")}</span>
      <div className="animate-loading-bar bg-primary fixed inset-x-0 top-0 z-60 h-1 origin-left" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-6 w-full max-w-72" />
      </div>
      <Card>
        <CardContent className="flex flex-col gap-6">
          <Skeleton className="h-(--control-height) w-full max-w-72" />
          {ROWS.map((row) => (
            <div key={row} className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-5 w-full max-w-48" />
                <Skeleton className="h-5 w-full max-w-64" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
