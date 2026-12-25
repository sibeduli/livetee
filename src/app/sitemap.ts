import type { MetadataRoute } from "next";

import { APP_CONFIG } from "@/config/app-config";

const PUBLIC_ROUTES = ["/dashboard/default", "/dashboard/users", "/dashboard/roles", "/auth/v1/login"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.map((route) => ({
    url: new URL(route, APP_CONFIG.url).href,
  }));
}
