import { createAppIcon } from "@/lib/app-icon";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => ["32", "180", "192"].map((size) => ({ size }));

/** The standard icon for browser tabs and phone home screens, used until the admin uploads one. */
export async function GET(_request: Request, { params }: RouteContext<"/api/icon/[size]">) {
  return createAppIcon(Number((await params).size));
}
