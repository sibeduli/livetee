import { useEffect, useRef, useState } from "react";

import { type Appearance, getImageUrl, IMAGE_KEYS, type ImageKey } from "@/lib/appearance/settings";

type Drafts = Partial<Record<ImageKey, { file: File; url: string }>>;

/** Keeps chosen images in the browser until the settings are saved. */
export function useImageDrafts(settings: Pick<Appearance, ImageKey>) {
  const [drafts, setDrafts] = useState<Drafts>({});
  const createdUrls = useRef<string[]>([]);

  useEffect(() => {
    const urls = createdUrls.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, []);

  const removeDraft = (key: ImageKey) => setDrafts(({ [key]: _removed, ...others }) => others);

  return {
    hasDrafts: Object.keys(drafts).length > 0,
    getUrl: (key: ImageKey) => {
      const savedId = settings[key];
      return drafts[key]?.url ?? (savedId && getImageUrl(savedId));
    },
    selectImage: (key: ImageKey, file: File) => {
      const url = URL.createObjectURL(file);
      createdUrls.current.push(url);
      setDrafts((current) => ({ ...current, [key]: { file, url } }));
    },
    removeDraft,
    clearDrafts: () => setDrafts({}),
    toFormData: () => {
      const files = new FormData();
      for (const key of IMAGE_KEYS) {
        const draft = drafts[key];
        if (draft) files.set(key, draft.file);
      }
      return files;
    },
  };
}
