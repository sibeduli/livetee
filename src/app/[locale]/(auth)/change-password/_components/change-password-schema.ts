import { z } from "zod";

import { confirmedPasswordFields, passwordMismatchIssue, passwordsMatch } from "@/lib/schemas";

export const changePasswordSchema = z.object(confirmedPasswordFields).refine(passwordsMatch, passwordMismatchIssue);

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
