"use server";

import { createFirstAdmin } from "@/server/first-admin";

import { type SetupValues, setupSchema } from "./_components/setup-schema";

export async function createFirstAdminAction(values: SetupValues): Promise<"created" | "closed" | "invalid"> {
  const parsed = setupSchema.safeParse(values);
  if (!parsed.success) return "invalid";

  const { name, email, password } = parsed.data;
  return (await createFirstAdmin({ name, email, password })) ? "created" : "closed";
}
