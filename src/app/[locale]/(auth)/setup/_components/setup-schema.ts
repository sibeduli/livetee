import { z } from "zod";

export const setupSchema = z
  .object({
    name: z.string().trim().min(1, "nameRequired").max(100, "nameTooLong"),
    email: z.email("emailInvalid").toLowerCase(),
    password: z.string().min(8, "passwordTooShort").max(128, "passwordTooLong"),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "passwordMismatch",
  });

export type SetupValues = z.infer<typeof setupSchema>;
