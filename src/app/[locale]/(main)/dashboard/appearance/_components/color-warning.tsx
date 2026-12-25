import type { ReactNode } from "react";

import { TriangleAlert } from "lucide-react";

export function ColorWarning({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="text-warning flex items-start gap-2">
      <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
      {children}
    </p>
  );
}
