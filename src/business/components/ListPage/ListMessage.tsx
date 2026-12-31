import BoundingBox from "@/src/business/components/BoundingBox";
import type { ReactNode } from "react";

type ListMessageProps = {
  /** Something broke, not just an empty list. */
  isBroken?: boolean;
  title: string;
  description?: string;
  role?: "alert";
  children?: ReactNode;
};

/** Stands where the list would be: an empty box, what happened, a way on. */
export function ListMessage({
  isBroken,
  title,
  description,
  role,
  children,
}: ListMessageProps) {
  return (
    <div
      role={role}
      data-box-track
      className="bg-studio flex flex-col items-center gap-2 overflow-hidden rounded-2xl border px-5 pb-12 text-center"
    >
      <BoundingBox isBroken={isBroken} className="-mx-5 h-64 self-stretch" />
      <h2 className="text-2xl text-balance">{title}</h2>
      {description && (
        <p className="text-muted-foreground max-w-md text-balance wrap-anywhere">
          {description}
        </p>
      )}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
