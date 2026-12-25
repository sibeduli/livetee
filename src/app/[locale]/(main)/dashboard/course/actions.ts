"use server";

import { refresh } from "next/cache";

import { type CourseValues, courseSchema } from "@/lib/course/schema";
import { saveCourse } from "@/server/course";
import { requirePageAccess } from "@/server/session";

export async function saveCourseAction(values: CourseValues): Promise<CourseValues | null> {
  await requirePageAccess("course");
  const parsed = courseSchema.safeParse(values);
  if (!parsed.success) return null;

  saveCourse(parsed.data);
  refresh();
  return parsed.data;
}
