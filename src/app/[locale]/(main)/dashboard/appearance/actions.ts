"use server";

import { refresh } from "next/cache";

import { detectImageType, MAX_IMAGE_SIZE } from "@/lib/appearance/image-file";
import { type Appearance, appearanceSchema } from "@/lib/appearance/settings";
import { resetAppearance, saveAppearance, type UploadedImage } from "@/server/appearance";
import { requirePageAccess } from "@/server/session";

type SaveResult = { settings: Appearance } | { error: "imageInvalid" | "failed" };

async function readImage(file: File): Promise<UploadedImage | null> {
  if (file.size > MAX_IMAGE_SIZE) return null;
  const data = Buffer.from(await file.arrayBuffer());
  const mimeType = detectImageType(data);
  return mimeType && { mimeType, data };
}

export async function saveAppearanceAction(settings: Appearance, files: FormData): Promise<SaveResult> {
  await requirePageAccess("appearance");
  const parsed = appearanceSchema.safeParse(settings);
  if (!parsed.success || !(files instanceof FormData)) return { error: "failed" };

  const file = files.get("logo");
  const logo = file instanceof File ? await readImage(file) : undefined;
  if (logo === null) return { error: "imageInvalid" };

  const saved = saveAppearance(parsed.data, logo);
  refresh();
  return { settings: saved };
}

export async function resetAppearanceAction(): Promise<SaveResult> {
  await requirePageAccess("appearance");
  const saved = resetAppearance();
  refresh();
  return { settings: saved };
}
