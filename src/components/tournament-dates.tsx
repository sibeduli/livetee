import { CalendarDays } from "lucide-react";
import { useFormatter } from "next-intl";

export function TournamentDates({ dates }: { dates: string[] }) {
  const format = useFormatter();
  // A calendar date has no time zone, so it is shown exactly as it was entered.
  const formatDate = (date: string) =>
    format.dateTime(new Date(`${date}T00:00:00Z`), { dateStyle: "medium", timeZone: "UTC" });
  const firstDate = dates[0];
  const lastDate = dates.at(-1);

  return (
    <p className="flex items-center gap-2">
      <CalendarDays aria-hidden className="text-muted-foreground size-5 shrink-0" />
      {firstDate && formatDate(firstDate)}
      {lastDate && lastDate !== firstDate && ` – ${formatDate(lastDate)}`}
    </p>
  );
}
