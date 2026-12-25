import { z } from "zod";

// Messages are keys from the "Validation" group in the messages files.
export const nameSchema = z.string().trim().min(1, "nameRequired").max(100, "nameTooLong");
export const emailSchema = z.email("emailInvalid").toLowerCase();
export const passwordSchema = z.string().min(8, "passwordTooShort").max(128, "passwordTooLong");

export const confirmedPasswordFields = { password: passwordSchema, confirmPassword: z.string() };

export const passwordsMatch = (values: { password: string; confirmPassword: string }) =>
  values.password === values.confirmPassword;

export const passwordMismatchIssue = { path: ["confirmPassword"], message: "passwordMismatch" };
