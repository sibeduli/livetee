"use client";

import { useTransition } from "react";

import { ArrowLeft, Pause, Play, SkipBack, SkipForward, Wifi, WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { SelectInput } from "@/components/select-input";
import { SettingsCard } from "@/components/settings-card";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useSlideTitle } from "@/hooks/use-slide-title";
import { useTvConnection } from "@/hooks/use-tv-connection";
import { Link, useRouter } from "@/i18n/navigation";
import { getSlides } from "@/lib/tv/slides";
import { ROW_LIMIT_VALUES, SECONDS_VALUES } from "@/lib/tv/state";
import type { ScreenChange, ScreenControl, TvContent } from "@/server/tv";

import { NO_TOURNAMENT, toTournamentId } from "../../_components/schemas";
import { changeScreenAction } from "../../actions";
import { ScreenLink } from "./screen-link";

interface ControlProps {
  screen: ScreenControl;
  tournaments: { id: string; name: string }[];
}

const listSlides = ({ leaderboard, winners, state }: TvContent) =>
  leaderboard ? getSlides(leaderboard, winners, state.rowLimit) : [];

export function Control({ screen, tournaments }: ControlProps) {
  const t = useTranslations("Screens");
  const tTv = useTranslations("Tv");
  const getTitle = useSlideTitle();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { content, connected, isOnline, slide, slideCount } = useTvConnection(screen, {
    role: "control",
    countSlides: (current) => listSlides(current).length,
    onGone: () => router.refresh(),
  });
  const { state } = content;
  const slides = listSlides(content);
  const current = slides[slide];

  const change = (target: number, values: ScreenChange = {}) =>
    startTransition(async () => {
      const isChanged = await changeScreenAction(screen.id, target, values).catch(() => false);
      if (!isChanged) toast.error(t("failed"));
    });
  const getName = (index: number) => {
    const item = slides[index];
    return item.pageCount > 1
      ? `${getTitle(item)}, ${tTv("page", { page: item.page, total: item.pageCount })}`
      : getTitle(item);
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Button asChild variant="ghost">
          <Link href="/dashboard/screens">
            <ArrowLeft data-icon="inline-start" />
            {t("back")}
          </Link>
        </Button>
        <PageHeader title={screen.name} description={t("controlDescription")} />
        <p role="status" className="flex items-center gap-2">
          {isOnline && connected > 0 ? (
            <Wifi aria-hidden className="size-5 shrink-0" />
          ) : (
            <WifiOff aria-hidden className="text-warning size-5 shrink-0" />
          )}
          {isOnline ? t("connected", { count: connected }) : tTv("reconnecting")}
        </p>
      </div>

      <section aria-label={t("remote")} className="bg-card flex flex-col gap-4 rounded-xl border p-4">
        <div className="text-center wrap-anywhere">
          <p className="text-muted-foreground">{t(state.isPlaying ? "nowPlaying" : "nowPaused")}</p>
          <p className="text-xl font-semibold">{current ? getName(slide) : t("nothing")}</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            aria-label={t("previous")}
            disabled={pending || slideCount < 2}
            onClick={() => change((slide - 1 + slideCount) % slideCount)}
            className="h-16"
          >
            <SkipBack className="size-7" />
          </Button>
          <Button
            aria-label={t(state.isPlaying ? "pause" : "play")}
            disabled={pending || slideCount === 0}
            onClick={() => change(slide, { isPlaying: !state.isPlaying })}
            className="h-16"
          >
            {state.isPlaying ? <Pause className="size-7" /> : <Play className="size-7" />}
          </Button>
          <Button
            variant="outline"
            aria-label={t("next")}
            disabled={pending || slideCount < 2}
            onClick={() => change((slide + 1) % slideCount)}
            className="h-16"
          >
            <SkipForward className="size-7" />
          </Button>
        </div>
      </section>

      {slides.length > 0 && (
        <SettingsCard title={t("slides")} description={t("slidesDescription")}>
          <ol className="flex max-h-96 flex-col gap-2 overflow-y-auto p-1">
            {slides.map((_, index) => (
              <li key={getName(index)}>
                <Button
                  variant={index === slide ? "default" : "outline"}
                  aria-current={index === slide ? "true" : undefined}
                  disabled={pending}
                  className="h-auto min-h-(--control-height) w-full justify-start py-2 text-left whitespace-normal"
                  onClick={() => change(index, { isPlaying: false })}
                >
                  {getName(index)}
                </Button>
              </li>
            ))}
          </ol>
        </SettingsCard>
      )}

      <SettingsCard title={t("settings")} description={t("settingsDescription")}>
        <FieldGroup>
          <SelectInput
            id="tournament"
            label={t("tournament")}
            description={t("tournamentHelp")}
            value={screen.tournamentId ?? NO_TOURNAMENT}
            options={[
              { value: NO_TOURNAMENT, label: t("noTournament") },
              ...tournaments.map(({ id, name }) => ({ value: id, label: name })),
            ]}
            onChange={(value) => change(0, { tournamentId: toTournamentId(value) })}
          />
          <SelectInput
            id="seconds"
            label={t("seconds")}
            value={SECONDS_VALUES.find((value) => Number(value) === state.secondsPerSlide) ?? ""}
            options={SECONDS_VALUES.map((value) => ({ value, label: t("secondsValue", { count: Number(value) }) }))}
            onChange={(value) => change(slide, { secondsPerSlide: Number(value) })}
          />
          <SelectInput
            id="row-limit"
            label={t("rowLimit")}
            description={t("rowLimitHelp")}
            value={ROW_LIMIT_VALUES.find((value) => Number(value) === state.rowLimit) ?? ""}
            options={ROW_LIMIT_VALUES.map((value) => ({
              value,
              label: value === "200" ? t("rowLimitAll") : t("rowLimitValue", { count: Number(value) }),
            }))}
            onChange={(value) => change(0, { rowLimit: Number(value) })}
          />
        </FieldGroup>
      </SettingsCard>
      <ScreenLink id={screen.id} name={screen.name} code={screen.code} />
    </div>
  );
}
