import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getCourse } from "@/server/course";
import { requirePageAccess } from "@/server/session";

import { CourseForm } from "./_components/course-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Course");
  return { title: t("title") };
}

export default async function Page() {
  await requirePageAccess("course");
  return <CourseForm saved={await getCourse()} />;
}
