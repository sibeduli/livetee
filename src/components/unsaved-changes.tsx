"use client";

import { createContext, type ReactNode, use, useEffect, useRef, useState } from "react";

import { useTranslations } from "next-intl";

import { ConfirmDialog } from "@/components/confirm-dialog";

interface UnsavedChanges {
  setUnsaved: (unsaved: boolean) => void;
  /** Runs the action now, or asks first when there are unsaved changes. */
  guard: (action: () => void) => void;
}

const UnsavedChangesContext = createContext<UnsavedChanges>({
  setUnsaved: () => undefined,
  guard: (action) => action(),
});

export const useUnsavedChanges = () => use(UnsavedChangesContext);

/** Asks before leaving the page while the form has unsaved changes. */
export function useWarnUnsaved(isUnsaved: boolean) {
  const { setUnsaved } = useUnsavedChanges();

  useEffect(() => {
    setUnsaved(isUnsaved);
    return () => setUnsaved(false);
  }, [isUnsaved, setUnsaved]);
}

export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const t = useTranslations("UnsavedChanges");
  const isUnsaved = useRef<boolean>(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const [value] = useState<UnsavedChanges>(() => ({
    setUnsaved: (unsaved) => {
      isUnsaved.current = unsaved;
    },
    guard: (action) => {
      if (isUnsaved.current) setPendingAction(() => action);
      else action();
    },
  }));

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
      const opensHere = event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey;
      if (!isUnsaved.current || !link || !opensHere || link.target === "_blank") return;

      event.preventDefault();
      event.stopPropagation();
      setPendingAction(() => () => link.click());
    };
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isUnsaved.current) event.preventDefault();
    };

    window.addEventListener("click", onClick, { capture: true });
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, []);

  return (
    <UnsavedChangesContext value={value}>
      {children}
      {pendingAction && (
        <ConfirmDialog
          title={t("title")}
          description={t("description")}
          confirmLabel={t("leave")}
          onConfirm={async () => {
            isUnsaved.current = false;
            setPendingAction(null);
            pendingAction();
          }}
          onClose={() => setPendingAction(null)}
        />
      )}
    </UnsavedChangesContext>
  );
}
