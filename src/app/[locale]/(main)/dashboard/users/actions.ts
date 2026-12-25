"use server";

import { refresh } from "next/cache";

import { requirePageAccess } from "@/server/session";
import { createUser, setTemporaryPassword, setUserActive, setUserRole, type UserError } from "@/server/users";

import {
  type AddUserValues,
  addUserSchema,
  type RoleValues,
  roleSchema,
  type TemporaryPasswordValues,
  temporaryPasswordSchema,
} from "./_components/schemas";

type ActionResult = UserError | "failed" | null;

function finish(result: ActionResult) {
  if (!result) refresh();
  return result;
}

export async function addUserAction(values: AddUserValues): Promise<ActionResult> {
  await requirePageAccess("users");
  const parsed = addUserSchema.safeParse(values);
  return parsed.success ? finish(await createUser(parsed.data)) : "failed";
}

export async function setRoleAction(userId: string, values: RoleValues): Promise<ActionResult> {
  await requirePageAccess("users");
  const parsed = roleSchema.safeParse(values);
  return parsed.success ? finish(setUserRole(String(userId), parsed.data.role)) : "failed";
}

export async function setActiveAction(userId: string, active: boolean): Promise<ActionResult> {
  await requirePageAccess("users");
  return finish(setUserActive(String(userId), active === true));
}

export async function setTemporaryPasswordAction(
  userId: string,
  values: TemporaryPasswordValues,
): Promise<ActionResult> {
  await requirePageAccess("users");
  const parsed = temporaryPasswordSchema.safeParse(values);
  return parsed.success ? finish(await setTemporaryPassword(String(userId), parsed.data.password)) : "failed";
}
