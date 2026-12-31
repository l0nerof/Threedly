import { cn } from "@/src/shared/utils/cn";
import { CircleAlert, CircleCheck, Info, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type NoteTone = "success" | "error" | "info";

const NOTE_LOOKS: Record<NoteTone, { clay: string; Icon: LucideIcon }> = {
  success: { clay: "bg-tone-green", Icon: CircleCheck },
  error: { clay: "bg-tone-red", Icon: CircleAlert },
  info: { clay: "bg-tone-yellow", Icon: Info },
};

/** A way on that stands in the note's text. */
export const NOTE_LINK =
  "focus-visible:ring-ring/50 rounded-sm font-extrabold underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-[3px]";

type ClayNoteProps = {
  children: ReactNode;
  className?: string;
  tone: NoteTone;
};

/** A slip of clay that says what has happened, for as long as it matters. */
function ClayNote({ children, className, tone }: ClayNoteProps) {
  const { clay, Icon } = NOTE_LOOKS[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "text-foreground inset-shadow-puff flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium text-pretty",
        clay,
        className,
      )}
    >
      <Icon aria-hidden className="size-5 shrink-0" />
      <div className="min-w-0 flex-1 wrap-anywhere">{children}</div>
    </div>
  );
}

export default ClayNote;
