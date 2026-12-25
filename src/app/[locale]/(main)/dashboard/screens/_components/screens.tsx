"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronRight, Plus, Tv } from "lucide-react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import { EmptyState } from "@/components/empty-state";
import { FormField } from "@/components/form-field";
import { PageHeader } from "@/components/page-header";
import { RefreshButton } from "@/components/refresh-button";
import { SelectField } from "@/components/select-field";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { Link, useRouter } from "@/i18n/navigation";
import type { ScreenRow } from "@/server/tv";

import { createScreenAction } from "../actions";
import { NO_TOURNAMENT, type ScreenValues, screenSchema } from "./schemas";

interface ScreensProps {
  screens: ScreenRow[];
  tournaments: { id: string; name: string }[];
}

export function Screens({ screens, tournaments }: ScreensProps) {
  const t = useTranslations("Screens");
  const [isAdding, setIsAdding] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title={t("title")} description={t("description")} />
        <div className="flex flex-wrap gap-2">
          <RefreshButton />
          <Button onClick={() => setIsAdding(true)}>
            <Plus data-icon="inline-start" />
            {t("add")}
          </Button>
        </div>
      </div>
      {screens.length === 0 ? (
        <EmptyState icon={Tv} title={t("emptyTitle")} description={t("emptyDescription")} className="border" />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {screens.map(({ id, name, tournamentName, connected }) => (
            <li key={id}>
              <Link
                prefetch={false}
                href={`/dashboard/screens/${id}`}
                className="bg-card hover:bg-muted focus-visible:ring-ring flex h-full items-center gap-3 rounded-xl border p-4 outline-none focus-visible:ring-2"
              >
                <Tv aria-hidden className="size-6 shrink-0" />
                <span className="min-w-0 flex-1 wrap-anywhere">
                  <span className="block text-lg font-semibold">{name}</span>
                  <span className="block">{tournamentName ?? t("noTournament")}</span>
                  <span className="text-muted-foreground block">{t("connected", { count: connected })}</span>
                </span>
                <ChevronRight aria-hidden className="size-5 shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {isAdding && (
        <Dialog open onOpenChange={setIsAdding}>
          <DialogContent>
            <AddScreen tournaments={tournaments} />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function AddScreen({ tournaments }: Pick<ScreensProps, "tournaments">) {
  const t = useTranslations("Screens");
  const router = useRouter();
  const form = useForm<ScreenValues>({
    resolver: zodResolver(screenSchema),
    defaultValues: { name: "", tournamentId: tournaments[0]?.id ?? NO_TOURNAMENT },
  });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const id = await createScreenAction(values).catch(() => null);
    if (id) router.push(`/dashboard/screens/${id}`);
    else form.setError("root", { message: t("failed") });
  });

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4">
      <DialogHeader className="pr-10">
        <DialogTitle>{t("add")}</DialogTitle>
        <DialogDescription>{t("addDescription")}</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <FormField
          control={form.control}
          name="name"
          autoComplete="off"
          label={t("name")}
          description={t("nameHelp")}
        />
        <SelectField
          control={form.control}
          name="tournamentId"
          label={t("tournament")}
          options={[
            { value: NO_TOURNAMENT, label: t("noTournament") },
            ...tournaments.map(({ id, name }) => ({ value: id, label: name })),
          ]}
        />
        <FieldError>{errors.root?.message}</FieldError>
      </FieldGroup>
      <DialogFooter>
        <SubmitButton pending={isSubmitting}>{t("save")}</SubmitButton>
      </DialogFooter>
    </form>
  );
}
