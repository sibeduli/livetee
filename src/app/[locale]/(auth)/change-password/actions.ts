"use server";

import { getSession } from "@/server/session";
import { changePassword } from "@/server/users";

import { type ChangePasswordValues, changePasswordSchema } from "./_components/change-password-schema";

export async function changePasswordAction(values: ChangePasswordValues): Promise<"changed" | "same" | "failed"> {
  const session = await getSession();
  const parsed = changePasswordSchema.safeParse(values);
  if (!session?.user.mustChangePassword || !parsed.success) return "failed";

  return (await changePassword(session.user.id, session.session.id, parsed.data.password)) ? "changed" : "same";
}
