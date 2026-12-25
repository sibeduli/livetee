"use client";

import { useTranslations } from "next-intl";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { accountPage, isCurrentPage, type PageId, pages } from "@/config/navigation";
import { Link, usePathname } from "@/i18n/navigation";

export function PageBreadcrumb({ viewablePages }: { viewablePages: readonly PageId[] }) {
  const t = useTranslations("Navigation");
  const pathname = usePathname();
  const [startPage, ...otherPages] = pages;
  const current = [...otherPages, accountPage].find((page) => isCurrentPage(page.url, pathname));
  if (!current || !viewablePages.includes(startPage.id)) return null;

  return (
    <Breadcrumb aria-label={t("breadcrumb")} className="mb-2">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link prefetch={false} href={startPage.url} className="flex min-h-11 items-center">
              {t(startPage.titleKey)}
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{t(current.titleKey)}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
