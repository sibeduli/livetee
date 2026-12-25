import { useTranslations } from "next-intl";

import { ROLES } from "@/config/roles";

export function useRoleOptions() {
  const t = useTranslations("Users.role");
  return ROLES.map((role) => ({ value: role, label: t(role) }));
}
