import { useEffect, useState } from "react";

/** Keeps a chosen logo in the browser until the settings are saved. */
export function useLogoDraft() {
  const [draft, setDraft] = useState<{ file: File; url: string } | null>(null);

  useEffect(() => {
    return () => {
      if (draft) URL.revokeObjectURL(draft.url);
    };
  }, [draft]);

  return {
    draft,
    selectLogo: (file: File) => setDraft({ file, url: URL.createObjectURL(file) }),
    clearLogo: () => setDraft(null),
  };
}
