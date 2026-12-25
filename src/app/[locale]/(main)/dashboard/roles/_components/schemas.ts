import { z } from "zod";

import { type PageId, pages } from "@/config/navigation";

export const roleFormSchema = z.object({
  name: z.string().trim().min(1, "roleNameRequired").max(40, "nameTooLong"),
  pages: z.array(z.custom<PageId>((value) => pages.some((page) => page.id === value))),
});

export type RoleFormValues = z.infer<typeof roleFormSchema>;
