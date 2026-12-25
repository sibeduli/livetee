import { z } from "zod";

import { emailSchema, nameSchema, passwordSchema } from "@/lib/schemas";

export const roleSchema = z.object({ role: z.string().min(1) });
export const temporaryPasswordSchema = z.object({ password: passwordSchema });
export const addUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  ...roleSchema.shape,
  ...temporaryPasswordSchema.shape,
});

export type RoleValues = z.infer<typeof roleSchema>;
export type TemporaryPasswordValues = z.infer<typeof temporaryPasswordSchema>;
export type AddUserValues = z.infer<typeof addUserSchema>;
