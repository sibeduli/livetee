import { cache } from "react";

import { connection } from "next/server";

import { asc, eq } from "drizzle-orm";

import {
  type CourseValues,
  courseSchema,
  HOLE_COUNT,
  PAR_VALUES,
  TIME_ZONES,
  type TimeZoneKey,
} from "@/lib/course/schema";

import { writeTransaction } from "./accounts";
import { db } from "./db";
import { hole, siteSetting, tee } from "./db/schema";
import { randomUUID } from "node:crypto";

const KEY = "course";

const detailsSchema = courseSchema.pick({ name: true, timeZone: true, localRules: true });
type CourseDetails = Pick<CourseValues, keyof typeof detailsSchema.shape>;

const DEFAULT_DETAILS: CourseDetails = { name: "", timeZone: "wib", localRules: "" };

/** The course this website belongs to. Every installation has exactly one. */
export const getCourseDetails = cache(async (): Promise<CourseDetails> => {
  await connection();
  const saved = db.select().from(siteSetting).where(eq(siteSetting.key, KEY)).get()?.value;
  const parsed = detailsSchema.safeParse(saved);
  return parsed.success ? parsed.data : DEFAULT_DETAILS;
});

export async function getTimeZone() {
  const { timeZone }: { timeZone: TimeZoneKey } = await getCourseDetails();
  return TIME_ZONES[timeZone];
}

export async function getCourse(): Promise<CourseValues> {
  const pars = new Map(
    db
      .select()
      .from(hole)
      .all()
      .map((row) => [row.number, row.par]),
  );

  return {
    ...(await getCourseDetails()),
    holes: Array.from({ length: HOLE_COUNT }, (_, index) => ({
      par: PAR_VALUES.find((par) => Number(par) === pars.get(index + 1)) ?? "4",
    })),
    tees: db.select({ name: tee.name }).from(tee).orderBy(asc(tee.position)).all(),
  };
}

export function saveCourse({ holes, tees, ...details }: CourseValues) {
  writeTransaction((tx) => {
    tx.insert(siteSetting)
      .values({ key: KEY, value: details })
      .onConflictDoUpdate({ target: siteSetting.key, set: { value: details } })
      .run();

    tx.delete(hole).run();
    tx.insert(hole)
      .values(holes.map(({ par }, index) => ({ number: index + 1, par: Number(par) })))
      .run();

    tx.delete(tee).run();
    if (tees.length === 0) return;
    tx.insert(tee)
      .values(tees.map(({ name }, position) => ({ id: randomUUID(), name, position })))
      .run();
  });
}
