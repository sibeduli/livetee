"use server";

import { refresh } from "next/cache";

import { getSession, requireUser } from "@/server/session";
import { changePassword, isCurrentPassword, setUserName } from "@/server/users";

import { type OwnPasswordValues, ownPasswordSchema, type ProfileValues, profileSchema } from "./_components/schemas";

export async function saveProfileAction(values: ProfileValues): Promise<"failed" | null> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return "failed";

  setUserName(user.id, parsed.data.name);
  refresh();
  return null;
}

export async function changeOwnPasswordAction(
  values: OwnPasswordValues,
): Promise<"wrongPassword" | "same" | "failed" | null> {
  const user = await requireUser();
  const session = await getSession();
  const parsed = ownPasswordSchema.safeParse(values);
  if (!session || !parsed.success) return "failed";

  const { currentPassword, password } = parsed.data;
  if (!(await isCurrentPassword(user.id, currentPassword))) return "wrongPassword";
  return (await changePassword(user.id, session.session.id, password)) ? null : "same";
}
