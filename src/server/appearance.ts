import { cache } from "react";

import { connection } from "next/server";

import { eq } from "drizzle-orm";

import {
  type Appearance,
  DEFAULT_APPEARANCE,
  IMAGE_KEYS,
  type ImageKey,
  parseAppearance,
} from "@/lib/appearance/settings";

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

/** Each image is replaced by a new upload, kept, or removed when the settings no longer have it. */
export function saveAppearance(settings: Appearance, uploads: Partial<Record<ImageKey, UploadedImage>> = {}) {
  return writeTransaction((tx) => {
    const previous = readAppearance(tx);
    const value = { ...settings };

    for (const key of IMAGE_KEYS) {
      const upload = uploads[key];
      const previousId = previous[key];
      const id = upload ? randomUUID() : settings[key] && previousId;
      if (upload && id)
        tx.insert(image)
          .values({ id, ...upload })
          .run();
      if (previousId && previousId !== id) tx.delete(image).where(eq(image.id, previousId)).run();
      value[key] = id;
    }

    tx.insert(siteSetting)
      .values({ key: KEY, value })
      .onConflictDoUpdate({ target: siteSetting.key, set: { value } })
      .run();
    return value;
  });
}

export const resetAppearance = () => saveAppearance(DEFAULT_APPEARANCE);
