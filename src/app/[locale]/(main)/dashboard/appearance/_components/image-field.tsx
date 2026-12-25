import { useRef, useState } from "react";

import Image from "next/image";

import { ImageUp, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldTitle } from "@/components/ui/field";
import { IMAGE_TYPES, MAX_IMAGE_SIZE } from "@/lib/appearance/image-file";

interface ImageFieldProps {
  id: string;
  label: string;
  description: string;
  url: string | null;
  onSelect: (file: File) => void;
  onRemove: () => void;
}

export function ImageField({ id, label, description, url, onSelect, onRemove }: ImageFieldProps) {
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
      <FieldTitle className="text-base">{label}</FieldTitle>
      <div className="flex flex-wrap items-center gap-3">
        {url && (
          <Image
            unoptimized
            src={url}
            alt={label}
            width={160}
            height={80}
            className="bg-background h-20 w-40 rounded-md border object-contain p-2"
          />
        )}
        <input
          ref={input}
          type="file"
          accept={IMAGE_TYPES.join(",")}
          aria-label={label}
          className="hidden"
          onChange={(event) => {
            select(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="outline"
          aria-label={`${t(url ? "imageReplace" : "imageChoose")}: ${label}`}
          aria-describedby={`${id}-help`}
          onClick={() => input.current?.click()}
        >
          <ImageUp data-icon="inline-start" />
          {t(url ? "imageReplace" : "imageChoose")}
        </Button>
        {url && (
          <Button type="button" variant="ghost" aria-label={`${t("imageRemove")}: ${label}`} onClick={onRemove}>
            <Trash2 data-icon="inline-start" />
            {t("imageRemove")}
          </Button>
        )}
      </div>
      {isInvalid ? (
        <FieldError id={`${id}-help`}>{t("errors.imageInvalid")}</FieldError>
      ) : (
        <FieldDescription id={`${id}-help`}>{description}</FieldDescription>
      )}
    </Field>
  );
}
