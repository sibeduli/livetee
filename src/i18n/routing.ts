import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["id", "en"],
  defaultLocale: "id",
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
});
