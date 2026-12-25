import type { Metadata } from "next";

import { requirePageAccess } from "@/server/session";

import { Preview } from "./_components/preview";

export const metadata: Metadata = { robots: { index: false } };

export default async function Page() {
  await requirePageAccess("appearance");
  return <Preview />;
}
