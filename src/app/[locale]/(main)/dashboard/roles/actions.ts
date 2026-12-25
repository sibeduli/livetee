"use server";

import { refresh } from "next/cache";

import { deleteRole, type RoleError, saveRole } from "@/server/roles";
import { requirePageAccess } from "@/server/session";

import { type RoleFormValues, roleFormSchema } from "./_components/schemas";

type ActionResult = RoleError | "failed" | null;

export async function saveRoleAction(roleId: string | null, values: RoleFormValues): Promise<ActionResult> {
  await requirePageAccess("roles");
  const parsed = roleFormSchema.safeParse(values);
  if (!parsed.success) return "failed";

  const error = saveRole(roleId === null ? null : String(roleId), parsed.data.name, parsed.data.pages);
  if (!error) refresh();
  return error;
}

export async function deleteRoleAction(roleId: string): Promise<ActionResult> {
  await requirePageAccess("roles");
  const error = deleteRole(String(roleId));
  if (!error) refresh();
  return error;
}
