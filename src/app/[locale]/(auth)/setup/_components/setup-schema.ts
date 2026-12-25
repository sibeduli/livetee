import { z } from "zod";

import { confirmedPasswordFields, emailSchema, nameSchema, passwordMismatchIssue, passwordsMatch } from "@/lib/schemas";

export const setupSchema = z
  .object({ name: nameSchema, email: emailSchema, ...confirmedPasswordFields })
  .refine(passwordsMatch, passwordMismatchIssue);

export type SetupValues = z.infer<typeof setupSchema>;
