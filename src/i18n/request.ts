import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";

import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { getTimeZone } from "@/server/course";

import { routing } from "./routing";

export default getRequestConfig(async ({ locale: requestedLocale }) => {
  const locale = requestedLocale ?? (await rootParams.locale());
  if (!hasLocale(routing.locales, locale)) notFound();

  return {
    locale,
    timeZone: await getTimeZone(),
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
