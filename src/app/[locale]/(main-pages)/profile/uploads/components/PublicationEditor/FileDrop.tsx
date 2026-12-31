import { formatFileSize } from "@/src/business/utils/formatFileSize";
import { cn } from "@/src/shared/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { type DragEvent, type ReactNode, useId, useState } from "react";
import { flushSync } from "react-dom";

/** What a file hangs over: the well, or the file that it would replace. */
export const DROP_AREA =
  "ease-spring outline-3 -outline-offset-10 outline-transparent outline-dashed transition-[scale,background-color,outline-color] duration-400 motion-reduce:transition-none data-over:bg-tone-red dark:data-over:bg-tone-red/40 data-over:outline-primary motion-safe:data-over:scale-101";

type FileDropProps = {
  accept: string;
  /** The button that opens the list of files. It outlives a change of the file. */
  buttonId: string;
  children: (drop: {
    isOver: boolean;
    browse: () => void;
    /** Takes a file that comes neither from the list nor from a drop. */
    select: (file: File) => void;
    undo: () => void;
  }) => ReactNode;
  /** Names the hidden input. */
  inputLabel: string;
  isDisabled: boolean;
  /** Whether the file was taken. */
  onSelect: (file: File | null) => boolean;
  /** Says what does fit. */
  refusal: string;
};

/** Takes a file that is dropped here or chosen from the list. */
export function FileDrop({
  accept,
  buttonId,
  children,
  inputLabel,
  isDisabled,
  onSelect,
  refusal,
}: FileDropProps) {
  const inputId = useId();
  const placeId = useId();
  const [isOver, setIsOver] = useState(false);
  const [isRefused, setIsRefused] = useState(false);

  function select(file: File | null) {
    flushSync(() => setIsRefused(!onSelect(file)));
    // The pressed button may have gone with the old look of the place.
    document.getElementById(buttonId)?.focus({ preventScroll: true });
    document.getElementById(placeId)?.scrollIntoView({ block: "nearest" });
  }

  function handleDragOver(event: DragEvent) {
    if (isDisabled || !event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setIsOver(true);
  }

  function handleDrop(event: DragEvent) {
    if (!isOver) return;
    event.preventDefault();
    setIsOver(false);
    const file = event.dataTransfer.files[0];
    if (file) select(file);
  }

  return (
    <div
      id={placeId}
      onDragOver={handleDragOver}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setIsOver(false);
      }}
      onDrop={handleDrop}
      className="flex scroll-my-24 flex-col gap-4"
    >
      {children({
        isOver,
        browse: () => document.getElementById(inputId)?.click(),
        select,
        undo: () => select(null),
      })}
      {isRefused && (
        <p role="alert" className="text-destructive text-sm font-medium">
          {refusal}
        </p>
      )}
      <input
        id={inputId}
        type="file"
        // The button stands for it: shown to no one, it is not read out twice.
        hidden
        aria-label={inputLabel}
        accept={accept}
        disabled={isDisabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) select(file);
        }}
      />
    </div>
  );
}

type DropWellProps = {
  art: ReactNode;
  /** The button of its `FileDrop`. */
  button: ReactNode;
  hint: string;
  isOver: boolean;
  title: string;
  /** Where there is nothing to drag with. */
  touchTitle: string;
};

/** The empty place for a file. */
export function DropWell({
  art,
  button,
  hint,
  isOver,
  title,
  touchTitle,
}: DropWellProps) {
  const t = useTranslations("Profile.uploads.editor");

  return (
    <div
      data-over={isOver || undefined}
      className={cn(
        "group/drop bg-muted inset-shadow-pressed flex flex-col items-center gap-2 rounded-3xl px-5 pt-8 pb-9 text-center",
        DROP_AREA,
      )}
    >
      {art}
      <p className="mt-3 text-2xl leading-tight font-extrabold tracking-tight text-balance sm:text-3xl">
        <span className="pointer-coarse:hidden">
          {isOver ? t("dropHere") : title}
        </span>
        <span className="hidden pointer-coarse:inline">{touchTitle}</span>
      </p>
      <p className="text-muted-foreground text-pretty">{hint}</p>
      <div className="mt-3">{button}</div>
    </div>
  );
}

type ChosenFileProps = {
  art?: ReactNode;
  /** The buttons of its `FileDrop`. */
  children: ReactNode;
  file: { name: string; size: number };
  isOver: boolean;
  /** Whether it is only on this screen so far. */
  isUnsaved: boolean;
};

/** The file that is in place. Another one can be dropped on it. */
export function ChosenFile({
  art,
  children,
  file,
  isOver,
  isUnsaved,
}: ChosenFileProps) {
  const t = useTranslations("Profile.uploads.editor");
  const locale = useLocale();

  return (
    <div
      data-over={isOver || undefined}
      className={cn(
        "bg-surface-elevated @container rounded-3xl border p-3",
        DROP_AREA,
        "-outline-offset-4",
      )}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        {art}
        <div className="min-w-32 flex-1 px-1 @md:min-w-44">
          <p className="font-semibold wrap-anywhere">{file.name}</p>
          <p className="text-muted-foreground text-sm">
            {formatFileSize(file.size, locale)}
            {isUnsaved && ` · ${t("localFile")}`}
          </p>
        </div>
        <div className="flex w-full flex-wrap gap-2 *:flex-1 @md:w-auto @md:*:flex-none">
          {children}
        </div>
      </div>
    </div>
  );
}
