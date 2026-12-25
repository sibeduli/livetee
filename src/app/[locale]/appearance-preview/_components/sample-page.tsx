import { CircleCheck, Clock, LayoutDashboard, Users } from "lucide-react";
import { useTranslations } from "next-intl";

import { SiteFooter } from "@/components/site-footer";
import { SiteLogo } from "@/components/site-settings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Appearance } from "@/lib/appearance/settings";

export function SamplePage({ settings }: { settings: Appearance }) {
  const t = useTranslations("Preview");

  return (
    <div inert className="flex min-h-dvh flex-col">
      <header className="bg-sidebar text-sidebar-foreground flex flex-wrap items-center gap-3 border-b p-3 font-semibold">
        <SiteLogo size="small" />
        <span className="min-w-0 wrap-anywhere">{settings.siteName}</span>
      </header>
      <main className="flex flex-1 flex-col gap-(--field-gap) p-4">
        {settings.breadcrumbs && (
          <p className="text-muted-foreground">
            {t("menuActive")} › <span className="text-foreground">{t("menuOther")}</span>
          </p>
        )}
        <nav className="flex flex-wrap gap-2">
          <Button>
            <LayoutDashboard />
            {t("menuActive")}
          </Button>
          <Button variant="ghost">
            <Users />
            {t("menuOther")}
          </Button>
        </nav>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("title")}</CardTitle>
            <CardDescription className="text-base">{t("description")}</CardDescription>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("name")}</TableHead>
                <TableHead>{t("status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Budi Santoso</TableCell>
                <TableCell>
                  <Badge>
                    <CircleCheck />
                    {t("done")}
                  </Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Siti Rahayu</TableCell>
                <TableCell>
                  <Badge variant="outline">
                    <Clock />
                    {t("waiting")}
                  </Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Card>
        <Card>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="sample">{t("field")}</FieldLabel>
                <Input id="sample" placeholder={t("placeholder")} />
                <FieldDescription>{t("help")}</FieldDescription>
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button>{t("save")}</Button>
                <Button variant="outline">{t("cancel")}</Button>
              </div>
            </FieldGroup>
          </CardContent>
        </Card>
      </main>
      <SiteFooter footerText={settings.footerText} footerLinks={settings.footerLinks.filter((link) => link.label)} />
    </div>
  );
}
