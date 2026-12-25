import { useRef, useState } from "react";

import Image from "next/image";

import { ImageUp, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldTitle } from "@/components/ui/field";
import { IMAGE_TYPES, MAX_IMAGE_SIZE } from "@/lib/appearance/image-file";

interface LogoFieldProps {
  url: string | null;
  onSelect: (file: File) => void;
  onRemove: () => void;
}

export function LogoField({ url, onSelect, onRemove }: LogoFieldProps) {
  const t = useTranslations("Appearance");
  const input = useRef<HTMLInputElement>(null);
  const [isInvalid, setIsInvalid] = useState(false);

  const select = (file: File | undefined) => {
    if (!file) return;
    const isAllowed = IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_SIZE;
    setIsInvalid(!isAllowed);
    if (isAllowed) onSelect(file);
  };

  return (
    <Field data-invalid={isInvalid}>
      <FieldTitle className="text-base">{t("logo")}</FieldTitle>
      <div className="flex flex-wrap items-center gap-3">
        {url && (
          <Image
            unoptimized
            src={url}
            alt={t("logo")}
            width={160}
            height={80}
            className="bg-background h-20 w-40 rounded-md border object-contain p-2"
          />
        )}
        <input
          ref={input}
          type="file"
          accept={IMAGE_TYPES.join(",")}
          aria-label={t("logoChoose")}
          className="hidden"
          onChange={(event) => {
            select(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <Button type="button" variant="outline" aria-describedby="logo-help" onClick={() => input.current?.click()}>
          <ImageUp data-icon="inline-start" />
          {t(url ? "logoReplace" : "logoChoose")}
        </Button>
        {url && (
          <Button type="button" variant="ghost" onClick={onRemove}>
            <Trash2 data-icon="inline-start" />
            {t("logoRemove")}
          </Button>
        )}
      </div>
      {isInvalid ? (
        <FieldError id="logo-help">{t("errors.imageInvalid")}</FieldError>
      ) : (
        <FieldDescription id="logo-help">{t("logoHelp")}</FieldDescription>
      )}
    </Field>
  );
}
