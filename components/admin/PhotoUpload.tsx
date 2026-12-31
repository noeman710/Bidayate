"use client";

import Image from "next/image";
import { useId, useRef, useState, type DragEvent } from "react";
import { ImageUp, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { Field, FieldError, FieldLabel } from "@/components/shadcn/field";
import { FilePicker } from "@/components/shadcn/file-picker";
import { coverUpload, photoSrc } from "@/content/photos";
import { readPicture, type PictureProblem } from "@/lib/admin/picture";
import { fill, upload as copy } from "@/messages/staff";
import { cn } from "cn";

/**
 * Drop a picture or choose one from the device. After Origin UI's image uploader (see docs/credits.md).
 * `value` is a photo key of content/photos.ts or an uploaded picture.
 */
export function PhotoUpload({
  name,
  label,
  error,
  value,
  onChange,
}: {
  name: string;
  label: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<PictureProblem>();
  const limits = { size: coverUpload.maxMegabytes };
  const said = problem ? fill(copy.problems[problem], limits) : error;

  async function take(file?: File) {
    if (!file || busy) return;
    setBusy(true);
    const picture = await readPicture(file);
    setBusy(false);
    if ("problem" in picture) return setProblem(picture.problem);
    setProblem(undefined);
    onChange(picture.src);
  }
  const drag = (inside: boolean) => (event: DragEvent) => {
    event.preventDefault();
    setOver(inside);
  };
  const choose = (
    <Button
      type="button"
      variant="secondary"
      data-field={name}
      disabled={busy}
      aria-describedby={`${id}-hint ${id}-error`}
      onClick={() => input.current?.click()}
    >
      <Upload aria-hidden />
      {busy ? copy.busy : value ? copy.replace : copy.choose}
    </Button>
  );
  return (
    <Field data-invalid={Boolean(said)} role="group" aria-labelledby={id}>
      <FieldLabel asChild>
        <span id={id}>{label}</span>
      </FieldLabel>
      <FilePicker ref={input} accept={coverUpload.types.join()} aria-label={label} onPick={(file) => void take(file)} />
      <div
        data-drop
        className={cn(
          "relative flex min-h-64 flex-col items-center justify-center overflow-hidden rounded-xl bg-background transition-colors",
          value ? "aspect-video" : "border-2 border-dashed border-input p-6 text-center",
          over && "border-ring bg-accent ring-3 ring-ring/50",
        )}
        onDragEnter={drag(true)}
        onDragOver={drag(true)}
        onDragLeave={drag(false)}
        onDrop={(event) => {
          drag(false)(event);
          void take(event.dataTransfer.files[0]);
        }}
      >
        {value ? (
          <>
            <Image
              src={photoSrc(value)}
              alt=""
              fill
              sizes="(max-width: 1023px) 100vw, 960px"
              className="object-cover"
            />
            <div className="absolute inset-x-3 bottom-3 flex flex-wrap justify-end gap-2">
              {choose}
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="text-destructive"
                aria-label={copy.remove}
                title={copy.remove}
                onClick={() => {
                  setProblem(undefined);
                  onChange("");
                }}
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
          </>
        ) : (
          <>
            <span aria-hidden className="mb-3 grid size-12 place-items-center rounded-full bg-accent">
              <ImageUp className="size-5" />
            </span>
            <p className="mb-4 font-medium">{copy.drop}</p>
            {choose}
          </>
        )}
      </div>
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">
        {fill(copy.hint, limits)}
      </p>
      <FieldError id={`${id}-error`}>{said}</FieldError>
    </Field>
  );
}
