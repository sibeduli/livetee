import { z } from "zod";

import { confirmedPasswordFields, nameSchema, passwordMismatchIssue, passwordsMatch } from "@/lib/schemas";

export const profileSchema = z.object({ name: nameSchema });
export const ownPasswordSchema = z
  .object({ currentPassword: z.string().min(1, "currentPasswordRequired").max(128), ...confirmedPasswordFields })
  .refine(passwordsMatch, passwordMismatchIssue);

export type ProfileValues = z.infer<typeof profileSchema>;
export type OwnPasswordValues = z.infer<typeof ownPasswordSchema>;
