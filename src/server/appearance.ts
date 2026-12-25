import { cache } from "react";

import { connection } from "next/server";

import { eq } from "drizzle-orm";

import { type Appearance, DEFAULT_APPEARANCE, parseAppearance } from "@/lib/appearance/settings";

import { type Transaction, writeTransaction } from "./accounts";
import { db } from "./db";
import { image, siteSetting } from "./db/schema";
import { randomUUID } from "node:crypto";

const KEY = "appearance";

export interface UploadedImage {
  mimeType: string;
  data: Buffer;
}

function readAppearance(source: typeof db | Transaction) {
  return parseAppearance(source.select().from(siteSetting).where(eq(siteSetting.key, KEY)).get()?.value);
}

/** Read again for every request, so changes are visible to everyone right away. */
export const getAppearance = cache(async () => {
  await connection();
  return readAppearance(db);
});

export function getImage(id: string) {
  return db.select().from(image).where(eq(image.id, id)).get();
}

/** The logo is replaced by a new upload, kept, or removed when the settings have no logo. */
export function saveAppearance(settings: Appearance, newLogo?: UploadedImage) {
  return writeTransaction((tx) => {
    const previous = readAppearance(tx);
    const logoId = newLogo ? randomUUID() : settings.logoId && previous.logoId;
    if (newLogo && logoId)
      tx.insert(image)
        .values({ id: logoId, ...newLogo })
        .run();
    if (previous.logoId && previous.logoId !== logoId) tx.delete(image).where(eq(image.id, previous.logoId)).run();

    const value = { ...settings, logoId };
    tx.insert(siteSetting)
      .values({ key: KEY, value })
      .onConflictDoUpdate({ target: siteSetting.key, set: { value } })
      .run();
    return value;
  });
}

export const resetAppearance = () => saveAppearance(DEFAULT_APPEARANCE);
