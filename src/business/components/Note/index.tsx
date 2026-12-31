import { cn } from "@/src/shared/utils/cn";
import { CircleAlert, CircleCheck, Info, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type NoteTone = "success" | "error" | "info";

const NOTE_LOOKS: Record<NoteTone, { surface: string; Icon: LucideIcon }> = {
  success: { surface: "bg-tone-green", Icon: CircleCheck },
  error: { surface: "bg-tone-red", Icon: CircleAlert },
  info: { surface: "bg-tone-yellow", Icon: Info },
};

/** A way on that stands in the note's text. */
export const NOTE_LINK =
  "focus-visible:ring-ring/50 rounded-sm font-medium underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-[3px]";

type NoteProps = {
  children: ReactNode;
  className?: string;
  tone: NoteTone;
};

/** Says what has happened, for as long as it matters. */
function Note({ children, className, tone }: NoteProps) {
  const { surface, Icon } = NOTE_LOOKS[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "text-foreground flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm text-pretty",
        surface,
        className,
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1 wrap-anywhere">{children}</div>
    </div>
  );
}

export default Note;
